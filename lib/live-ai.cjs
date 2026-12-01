const fs=require('node:fs/promises');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const {makeAss,buildFilter,safeBox}=require('./clip-editor.cjs');
const {transcribeClip}=require('./live-captions.cjs');
const {analysisWindow,selectMoment}=require('./moment-selection.cjs');

function startLiveAI({session,getCurrent,segments,runFile,config,clipsDir,root,analyze}){
 const ai=session.ai={state:config.GEMINI_API_KEY?'waiting':'unconfigured',clips:[],message:config.GEMINI_API_KEY?'Aguardando vídeo suficiente para a primeira análise.':'Configure a chave Gemini para gerar clipes automáticos.',index:0,offset:0,failures:0,durations:new Map(),position:0,selected:[]};
 if(!config.GEMINI_API_KEY)return;
 const active=()=>getCurrent()===session&&session.status==='recording';
 const schedule=ms=>{if(active())ai.timer=setTimeout(tick,ms)};
 async function duration(file,cache=true){if(cache&&ai.durations.has(file))return ai.durations.get(file);const raw=await runFile('ffprobe',['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',file]);const value=Number(raw.trim());if(!Number.isFinite(value)||value<=0||value>600)throw Error('Não foi possível medir o vídeo recebido.');if(cache)ai.durations.set(file,value);return value}
 async function tick(){if(!active())return;let sample,compressed,listing,assFile,out;let advanced=false,retryDelay=0;try{
  const list=segments(session.dir);list.pop();if(ai.index>=list.length){ai.state='waiting';ai.message='Aguardando mais vídeo para a próxima análise.';return}
  const {target,window:windowSeconds}=analysisWindow(session.clipSeconds||30);let available=-ai.offset,end=ai.index;const used=[];
  while(end<list.length&&available<windowSeconds){const name=list[end++],d=await duration(path.join(session.dir,name));available+=d;used.push({name,d})}
  if(available<windowSeconds){ai.state='waiting';ai.message='Aguardando mais vídeo para a próxima análise.';return}
  ai.state='analyzing';ai.message='Gemini está analisando um trecho da live.';
  const id=randomUUID();listing=path.join(session.dir,`${id}.txt`);sample=path.join(session.dir,`${id}.mp4`);compressed=path.join(session.dir,`${id}-ai.mp4`);
  await fs.writeFile(listing,used.map(x=>`file '${path.join(session.dir,x.name).replace(/\\/g,'/').replace(/'/g,"'\\''")}'`).join('\n'));
  await runFile('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',listing,'-ss',String(ai.offset),'-t',String(windowSeconds),'-map','0:v:0','-map','0:a:0?','-c:v','libx264','-preset','ultrafast','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',sample]);
  const actual=await duration(sample,false);if(actual<target)throw Error('O trecho capturado é curto demais para a duração escolhida.');
  await runFile('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',sample,'-vf','scale=480:-2','-c:v','libx264','-preset','ultrafast','-b:v','550k','-c:a','aac','-b:a','64k','-movflags','+faststart',compressed]);
  const result=await analyze(compressed,config,actual,target);if(!active())return;
  const threshold=({Baixa:0.8,'Média':0.55,Alta:0.35})[session.sensitivity]??0.55;if(result.interessante&&result.confianca>=threshold){const choice=selectMoment(result,actual,target,ai.position,ai.selected);if(choice){const {start,length}=choice;
   let captions=[];
   if(session.subtitles!==false){
    ai.message='Gerando legendas a partir do áudio do clipe.';
    captions=await transcribeClip(runFile,sample,config,start,length);
   }
   if(!active())return;
   ai.state='rendering';ai.message='Preparando o clipe selecionado pela IA.';const outputId=randomUUID(),aspect=session.aspect;out=path.join(clipsDir,`${outputId}.mp4`);const assId=randomUUID();assFile=path.join(session.dir,`${assId}.ass`);const rel=path.relative(root,assFile).replace(/\\/g,'/');await fs.writeFile(assFile,makeAss({aspect,title:result.titulo,hook:result.gancho,words:captions,start,duration:length}),'utf8');const box=session.scene==='Vídeo inteiro'?null:safeBox(result.camera);
   const fadeOut=Math.max(0,length-0.03).toFixed(3);await runFile('ffmpeg',['-hide_banner','-loglevel','error','-y','-ss',String(start),'-i',sample,'-t',String(length),'-filter_complex',buildFilter(aspect,box,rel),'-map','[v]','-map','0:a:0?','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-af',`afade=t=in:st=0:d=0.03,afade=t=out:st=${fadeOut}:d=0.03`,'-movflags','+faststart',out]);
   if(!active()){await fs.unlink(out).catch(()=>{});return}const item={id:outputId,name:String(result.titulo).slice(0,100)||'Momento da live',date:new Date().toISOString(),url:`/media/${outputId}.mp4`,source:'ai',description:typeof result.descricao==='string'?result.descricao.trim().slice(0,500):'',hashtags:Array.isArray(result.hashtags)?result.hashtags.filter(x=>typeof x==='string').map(x=>x.trim().replace(/^#+/,'')).filter(x=>/^[\p{L}\p{N}_]+$/u.test(x)).slice(0,5).map(x=>'#'+x):[],aspect,hasSubtitles:!!captions?.length,hasCamera:!!box};ai.clips.unshift(item);ai.selected.push({start:choice.momentStart,end:choice.momentEnd});ai.selected=ai.selected.filter(x=>x.end>ai.position-windowSeconds);out=undefined;ai.message='Novo clipe editado pela IA.';
  }else ai.message='O momento era repetido ou não cabia na duração escolhida.'}else ai.message='Nenhum momento selecionado nesta análise.';
  let remaining=target+ai.offset;ai.position+=target;for(const {d} of used){if(remaining>=d-0.001){remaining-=d;ai.index++;ai.offset=0}else{ai.offset=remaining;remaining=0;break}}
  advanced=true;ai.failures=0;ai.state='waiting';
 }catch(e){
  const phase=ai.state;
  const geminiStatus=e.message.match(/Gemini retornou erro (\d{3})/)?.[1];
  const geminiErrors={
   400:'O Gemini rejeitou a requisição. Confira o modelo e a configuração.',
   401:'O Gemini não aceitou a chave configurada.',
   403:'A chave do Gemini não tem acesso ao modelo configurado.',
   404:'O modelo Gemini configurado não está disponível.',
   429:'O Gemini atingiu o limite de requisições ou a cota da conta.'
  };
  ai.failures++;ai.state='error';
  ai.message=geminiStatus?(geminiErrors[geminiStatus]||'O Gemini retornou erro HTTP '+geminiStatus+'.')
   :phase==='rendering'?'Não foi possível renderizar o clipe selecionado.'
   :/Gemini.*demorou|ETIMEDOUT/i.test(e.message)?'O Gemini não respondeu a tempo.'
   :/JSON|Resposta Gemini/i.test(e.message)?'O Gemini retornou uma resposta que o aplicativo não conseguiu ler.'
   :'Não foi possível preparar ou analisar este trecho.';
  if(geminiStatus==='503'){
   retryDelay=30000*2**Math.min(ai.failures-1,2);
   ai.message+=' Nova tentativa em '+retryDelay/1000+' s. A captura continua.';
  }else if(ai.failures<3){
   retryDelay=30000;
   ai.message+=' Tentaremos novamente.';
  }else{
   ai.message+=' Análise pausada após três falhas; reinicie a live para tentar novamente.';
  }
 }finally{
  for(const file of [sample,compressed,listing,assFile,out])if(file)await fs.unlink(file).catch(()=>{});
  if(active()&&(ai.state!=='error'||retryDelay))schedule(retryDelay|| (advanced?1000:4000));
 }}
 schedule(4000);
}
module.exports={startLiveAI};
