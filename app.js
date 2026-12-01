const $=s=>document.querySelector(s),app=$('#app');
const nav=[['dashboard','⌂','Início'],['videos','▣','Meus vídeos'],['cuts','✂','Meus cortes'],['ao-vivo','◉','Ao vivo'],['atividade','▥','Atividade'],['biblioteca','▧','Biblioteca'],['musicas','♫','Músicas'],['marca','▧','Marca'],['plano','♕','Plano'],['settings','☷','Configurações'],['ajuda','ⓘ','Ajuda']];
let state=JSON.parse(localStorage.getItem('clipflow-state')||'{}');state.videos??=[];state.cuts??=[];state.activity??=[];state.name??='caue';state.aspect??='16:9';state.clipSeconds??=45;let liveState='idle';let page=location.pathname.slice(1)||'dashboard';let tab='todos', selectedCutId='';
state.hiddenLiveCuts??=[];
const save=()=>localStorage.setItem('clipflow-state',JSON.stringify(state));const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function go(p){history.pushState({},'',`/${p}`);page=p;render();window.scrollTo(0,0);$('#main-content').focus({preventScroll:true})}window.onpopstate=()=>{page=location.pathname.slice(1)||'dashboard';render()};
function log(s){state.activity.unshift({text:s,date:new Date().toLocaleString('pt-BR')});save()}
function toast(s){let x=document.createElement('div');x.className='toast';x.setAttribute('role','status');x.textContent=s;document.body.append(x);setTimeout(()=>x.remove(),4000)}
const button=(label,action,cls='')=>`<button class="${cls}" data-action="${action}">${label}</button>`;
function routeLink(id,label,classes=''){
 return `<a href="/${id}" data-page="${id}" class="${classes}">${label}</a>`;
}
function layout(body) {
 const groups = [['Estúdio',[nav[0],nav[3],nav[4]]],['Conteúdo',[nav[1],nav[2],nav[5],nav[6],nav[7]]]];
 const initial = esc(state.name[0]?.toUpperCase()||'C');
 return `<div class="shell${page==='dashboard'?' shell-home':''}">
 <a class="skip-link" href="#main-content">Pular para o conteúdo</a>
 <aside class="studio-side">
  <div class="side-top">
   ${routeLink('dashboard','<img src="/live-loom-icon.png" alt="" class="brand-icon"><strong class="brand-wordmark">Live<span>Loom</span></strong>','studio-brand')}
   <button class="side-toggle" type="button" aria-expanded="false" aria-controls="side-links">Menu</button>
  </div>
  <div id="side-links" class="side-links">
   <nav class="side-nav" aria-label="Navegação principal">
    ${groups.map(([heading,items])=>`<div class="side-group">
     <p>${heading}</p>
     ${items.map(([id,icon,label])=>`<a href="/${id}" data-page="${id}" ${page===id?'aria-current="page"':''}><span aria-hidden="true">${icon}</span>${label}</a>`).join('')}
    </div>`).join('')}
   </nav>
   ${routeLink('videos','<span aria-hidden="true">＋</span> Importar vídeo','side-new')}
   <div class="side-bottom">
    <nav class="side-utilities" aria-label="Conta e suporte">
     ${[nav[8],nav[9],nav[10]].map(([id,,label])=>`<a href="/${id}" data-page="${id}" ${page===id?'aria-current="page"':''}>${label}</a>`).join('')}
    </nav>
    ${routeLink('settings',`<span class="side-avatar" aria-hidden="true">${initial}</span><span><strong>${esc(state.name)}</strong><small>Conta pessoal</small></span>`,'side-account')}
    <button type="button" class="side-logout" data-signout>↪ &nbsp; Sair da conta</button>
   </div>
  </div>
 </aside>
 <main id="main-content" class="main page-${esc(page)}" tabindex="-1">${body}
 ${page==='settings'&&!state.dismissWhats?`<details class="notice panel"><summary>Preferências de contato</summary><p class="muted">Escolha se deseja receber dicas pelo WhatsApp.</p><label for="phone">Número com DDD</label><div class="row"><input id="phone" type="tel" class="grow" placeholder="(11) 91234-5678">${button('Salvar','whatsapp','primary')}${button('Agora não','dismiss')}</div><label class="check"><input id="consent" type="checkbox"> Aceito receber dicas e novidades pelo WhatsApp.</label></details>`:''}
 </main></div>`;
}

app.addEventListener('click',event=>{
 const signout=event.target.closest('[data-signout]');
 if(signout){signout.disabled=true;window.cloudSignOut();return;}
 const toggle=event.target.closest('.side-toggle');
 if(toggle)toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
});

app.addEventListener('submit',event=>{
 const form=event.target.closest('[data-post-form]');if(!form)return;
 event.preventDefault();const item=state.cuts.find(cut=>cut.id===form.dataset.postForm);if(!item)return;
 const data=new FormData(form);item.name=String(data.get('title')||'').trim()||item.name;
 item.description=String(data.get('description')||'').trim();item.hashtags=String(data.get('hashtags')||'').trim().split(/\s+/).filter(Boolean);
 save();render();toast('Texto salvo neste navegador.');
});
app.addEventListener('click',async event=>{
 const button=event.target.closest('[data-copy-post]');if(!button)return;
 const data=new FormData(button.closest('form'));
 const text=['title','description','hashtags'].map(key=>String(data.get(key)||'').trim()).filter(Boolean).join('\n\n');
 try{await navigator.clipboard.writeText(text);toast('Texto copiado.');}catch{toast('Não foi possível copiar. Selecione e copie o texto manualmente.');}
});

function dashboard() {
 const recent=state.cuts.slice(0,3);
 const videos=state.videos.slice(0,4);
 return `<section class="dashboard-overview">
  <div class="overview-intro"><p class="dashboard-kicker">Seu estúdio</p><h1>Olá, ${esc(state.name)}.</h1><p class="muted">Acompanhe seus vídeos e crie novos cortes.</p></div>
  <div class="overview-metrics" aria-label="Resumo do estúdio">
   ${routeLink('videos',`<span>Vídeos</span><strong>${state.videos.length}</strong><small>importados</small>`,'overview-metric')}
   ${routeLink('cuts',`<span>Cortes</span><strong>${state.cuts.length}</strong><small>na biblioteca</small>`,'overview-metric')}
   ${routeLink('atividade',`<span>Atividade</span><strong>${state.activity.length}</strong><small>registros</small>`,'overview-metric')}
  </div>
 </section>
 <section class="dashboard-spotlight">
  <div class="spotlight-copy"><p class="dashboard-kicker">Novo projeto</p><h2>Transforme momentos<br>em bons cortes.</h2><p>Acompanhe lives ou importe um vídeo para criar seus clipes.</p><div class="row">
   ${routeLink('ao-vivo','Abrir estúdio ao vivo','action-link primary')}
   ${routeLink('cuts','Ver meus cortes','action-link spotlight-secondary')}
  </div></div>
  <div class="spotlight-clips" aria-label="Prévia dos cortes recentes">
   ${recent.length?recent.map(item=>`<a class="spotlight-clip" href="/cuts" data-page="cuts" data-open-cut="${esc(item.id)}" aria-label="Abrir corte ${esc(item.name)}"><video autoplay muted loop playsinline preload="metadata" data-video="${esc(item.id)}" aria-hidden="true"></video><span>${esc(item.name)}</span></a>`).join(''):`<div class="spotlight-empty"><strong>Seus melhores momentos aparecem aqui</strong><span>Inicie uma live para criar seu primeiro clipe.</span></div>`}
  </div>
 </section>
 <section class="dashboard-videos">
  <div class="section-head"><h2>Vídeos recentes</h2>${routeLink('videos','Ver todos','link')}</div>
  ${videos.length?`<div class="dashboard-video-list">${videos.map(item=>`<article class="dashboard-video"><video controls playsinline preload="metadata" data-video="${esc(item.id)}" aria-label="${esc(item.name)}"></video><strong>${esc(item.name)}</strong></article>`).join('')}</div>`:`<div class="dashboard-videos-empty"><strong>Nenhum vídeo ainda</strong><p>Importe uma gravação para criar seu primeiro corte.</p>${routeLink('videos','Importar vídeo','link')}</div>`}
 </section>`;
}

const segment=(key,label,values,def)=>`<fieldset class="capture-field"><legend>${label}</legend><div class="segment" data-group="${key}">${values.map(v=>`<button type="button" class="${v===def?'on':''}" aria-pressed="${v===def}" data-select="${esc(v)}">${v}</button>`).join('')}</div></fieldset>`;
function live(){return `<header class="page-heading live-heading"><div><h1>Estúdio ao vivo</h1><p class="muted small">Cole o link para acompanhar a transmissão e encontrar possíveis momentos para corte.</p></div><div class="live-quota"><b>30 min de live restantes</b>${button('Como as horas são contadas?','hours','link small')}</div></header><div class="live-desk"><section class="panel live-setup"><div class="capture-heading"><h2>Fonte da transmissão</h2><span>Kick · Twitch · YouTube</span></div><label class="field-label" for="liveUrl">Link da live</label><div class="row"><input id="liveUrl" class="grow" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="Cole o link da live na Kick, Twitch ou YouTube">${button('◉ &nbsp; Assistir live','watch','primary')}</div><details class="capture-options"><summary>Opções de captura e edição</summary><div class="options">${segment('duration','Duração do clipe',['30 s','45 s','60 s','90 s'],state.clipSeconds+' s')}${segment('sensitivity','Sensibilidade',['Baixa','Média','Alta'],'Média')}${segment('aspect','Proporção do clipe',['16:9','9:16'],state.aspect)}${segment('format','Formato de cena',['Automático','Momento congelado','Reação TikTok','Câmera + jogo','Seguir rosto','Vídeo inteiro'],'Automático')}</div><div class="options capture-appearance"><label class="check"><input type="checkbox" checked> Título no vídeo</label><label class="capture-select"><span>Posição do gancho</span><select><option>Na faixa (o clipe todo)</option><option>Sem gancho</option><option>Sobre o vídeo</option></select></label><label class="capture-select"><span>Estilo do gancho</span><select><option>Viral</option><option>Minimalista</option></select></label><label class="capture-select"><span>Cor do gancho</span><select><option>Padrão do estilo</option><option>Vermelho</option><option>Branco</option></select></label><label class="capture-select"><span>Duração do gancho</span><select><option>Automático (o clipe todo)</option><option>Primeiros segundos</option></select></label><label class="check"><input id="live-subtitles" type="checkbox" checked> Legenda</label><label class="capture-select"><span>Estilo da legenda</span><select><option>Amarelo Pop</option><option>Branco</option></select></label></div><p class="tiny muted">A IA analisa trechos consecutivos e cria clipes com título; as legendas dependem da transcrição obtida. Algumas opções de cena e aparência ainda não alteram o resultado. O envio ao Gemini pode gerar custos.</p></details></section><div class="live-monitor"><div id="live-status" class="monitor-status" role="status">Verificando captura…</div><div id="live-workspace" class="live-workspace hide"><section class="live-viewer" aria-label="Transmissão ao vivo"><div class="live-picture"><img id="live-frame-image" alt="Prévia recente da transmissão"/><div class="live-overlay"><span id="ai-badge" class="live-label">● Conectando</span><div class="row"><button class="live-control" data-action="sound">Assistir com som</button><a id="open-platform" class="live-control" target="_blank" rel="noopener noreferrer">Abrir na plataforma</a></div></div><span id="live-caption" class="live-caption">Prévia da live · atualiza a cada 3 s · sem som</span><div id="live-embed" class="live-embed hide"></div></div><div class="live-footer"><b id="live-channel">Live</b><span id="live-platform" class="muted tiny"></span><p id="live-meta" class="tiny muted"></p><div class="row">${button('✂ &nbsp; Clipar agora','clipLive','primary')}${button('Parar','stopLive')}<span id="live-ai-message" class="tiny muted"></span></div></div></section><aside class="panel clips-panel"><div class="section-head"><h3>Clipes das lives</h3><span id="ai-count" class="count-badge">0 prontos</span></div><p class="tiny muted">Os mais novos primeiro. Toque no vídeo para assistir. Eles também ficam em Meus cortes.</p><div id="ai-clips" class="ai-clips"><div class="tile empty tiny">Os clipes selecionados pela IA aparecerão aqui.</div></div></aside></div><section id="live-idle-help" class="monitor-idle"><div class="monitor-frame"><span class="monitor-play" aria-hidden="true">▶</span><h2>Monitor da live</h2><p>A prévia e os clipes aparecem aqui quando a captura começar.</p></div></section></div></div>`}
const clipDate=new Intl.DateTimeFormat('pt-BR',{dateStyle:'medium',timeStyle:'short'});
function formatClipDate(value){const date=new Date(value);return Number.isNaN(date.getTime())?value:clipDate.format(date)}
function emptyCuts(){
 if(state.cuts.length) return '<strong>Nenhum corte nesta categoria.</strong>';
 return `<strong>Você ainda não tem cortes.</strong><p>Abra uma live para criar clipes automáticos ou importe um vídeo.</p><div class="row">${routeLink('ao-vivo','Abrir estúdio ao vivo','action-link primary')}${routeLink('videos','Importar vídeo','action-link secondary')}</div>`;
}

function cutsPage(){
 const cuts=state.cuts.filter(item=>tab==='todos'||(tab==='live'?Boolean(item.url):!item.url));
 const cut=cuts.find(item=>item.id===selectedCutId)||cuts[0];
 const queue=cuts.map(item=>`<li><button type="button" class="queue-item" data-cut="${esc(item.id)}" aria-pressed="${item===cut}">
  <span class="queue-play" aria-hidden="true">▶</span>
  <span><strong>${esc(item.name)}</strong><small>${item.url?'Live':'Vídeo'}${item.aspect?' · '+esc(item.aspect):''}</small></span>
 </button></li>`).join('');
 return `<header class="page-heading"><h1>Meus cortes</h1><p class="muted">Selecione um clipe para assistir ou baixar.</p></header>
 <div class="cut-bench">
  <aside class="cut-bin" aria-label="Lista de cortes">
   <div class="bin-heading"><h2>Biblioteca de cortes</h2><span>${cuts.length}</span></div>
   <div class="tabs" role="group" aria-label="Origem do corte">${[['todos','Todos'],['vídeos','Vídeos'],['live','Lives']].map(([value,label])=>`<button type="button" aria-pressed="${tab===value}" data-tab="${value}">${label}</button>`).join('')}</div>
   ${queue?`<ol class="cut-queue">${queue}</ol>`:'<p class="bin-empty muted">Nenhum clipe para exibir.</p>'}
  </aside>
  <section class="cut-stage" aria-label="Player do corte">
   ${cut?`<div class="cut-screen"><video controls playsinline preload="metadata" aria-label="${esc(cut.name)}" data-video="${esc(cut.id)}"></video></div>
    <div class="cut-inspector"><div><h2>${esc(cut.name)}</h2><p>${esc(formatClipDate(cut.date))}${cut.aspect?' · '+esc(cut.aspect):''}</p></div>
     <div class="row"><button class="quiet-danger" data-delete="${esc(cut.id)}" data-kind="cuts">Excluir</button><button class="primary" data-download="${esc(cut.id)}">Baixar clipe</button></div></div>
     <form class="post-copy" data-post-form="${esc(cut.id)}"><h3>Texto para publicação</h3><p class="muted tiny">Revise e edite as sugestões antes de publicar. Alterar este título não muda o texto já gravado no vídeo.</p><label>Título<input name="title" maxlength="100" value="${esc(cut.name)}" required></label><label>Descrição<textarea name="description" rows="3" maxlength="1000">${esc(cut.description||'')}</textarea></label><label>Hashtags<input name="hashtags" maxlength="300" value="${esc(Array.isArray(cut.hashtags)?cut.hashtags.join(' '):'')}"></label><div class="row"><button type="submit">Salvar texto</button><button type="button" data-copy-post>Copiar texto</button></div></form>`:
    `<div class="stage-empty">${emptyCuts()}</div>`}
  </section>
 </div>`;
}

function videosPage(){
 return `<header class="page-heading"><h1>Meus vídeos</h1><p class="muted">Importe vídeos e escolha o trecho que quer cortar.</p></header>
 <div class="video-work">
  <section class="upload-panel panel">
   <label for="file"><strong>Importar vídeo</strong><span class="muted">Escolha um arquivo do seu computador.</span></label>
   <input type="file" accept="video/*" id="file"><p class="tiny muted">Os arquivos ficam salvos neste navegador.</p>
  </section>
  <section class="home-section">
   <div class="section-head"><h2>Arquivos importados</h2><span class="muted">${state.videos.length}</span></div>
   ${state.videos.length?`<div class="video-list">${state.videos.map(item=>`<article class="video-row">
    <video controls playsinline preload="metadata" aria-label="${esc(item.name)}" data-video="${esc(item.id)}"></video>
    <div><h3>${esc(item.name)}</h3><p class="muted tiny">${esc(formatClipDate(item.date))}</p>
    <div class="row"><button class="primary" data-edit="${esc(item.id)}">Criar corte manual</button><button class="quiet-danger" data-delete="${esc(item.id)}" data-kind="videos">Excluir</button></div></div>
   </article>`).join('')}</div>`:'<p class="empty-line">Nenhum vídeo importado ainda.</p>'}
  </section>
 </div>`;
}

function generic(){let data={nuvem:['CONTA','Backup','Gerencie seus arquivos na nuvem.'],atividade:['ATIVIDADE','Atividade','Acompanhe suas ações e processamentos.'],biblioteca:['SEUS ARQUIVOS','Biblioteca','Seus arquivos em um só lugar.'],musicas:['SEUS ARQUIVOS','Músicas','Organize as músicas para seus vídeos.'],marca:['SEUS ARQUIVOS','Marca','Personalize a identidade dos seus cortes.'],plano:['CONTA','Plano','Conheça seu plano e seus créditos.'],settings:['CONTA','Configurações','Gerencie sua conta.'],ajuda:['SUPORTE','Ajuda','Encontre ajuda para usar o Live Loom.']};let [tag,title,sub]=data[page]||data.ajuda;let inner=page==='nuvem'?'':page==='atividade'?state.activity.map(x=>`<div class="tile"><b>${esc(x.text)}</b><div class="muted tiny">${esc(x.date)}</div></div>`).join('')||'<div class="empty">Nenhuma atividade ainda.</div>':page==='settings'?`<form id="settings"><label for="settings-name">Nome</label><p><input id="settings-name" name="name" value="${esc(state.name)}" required></p><button class="primary">Salvar alterações</button></form><p>${routeLink('nuvem','Gerenciar backup na nuvem','link')}</p>`:page==='plano'?'<div class="tile"><span class="pill">PLANO ATUAL</span><h2>Plano Grátis</h2><p>30 / 30 minutos</p><div class="meter"></div><p class="muted">A cobrança e os planos pagos não estão conectados nesta versão local.</p></div>':page==='ajuda'?'<div class="tile"><h3>Como começar?</h3><p class="muted">Envie um vídeo em Meus vídeos e use o editor manual para criar um corte. Para criar cortes automáticos, cole o link de uma transmissão pública em Ao vivo e inicie a captura.</p></div>':`<div class="empty">Nenhum item em ${title.toLowerCase()}.</div>`;return `<div class="eyebrow white">${tag}</div><h1>${title}</h1><p class="muted">${sub}</p><section class="panel">${inner}</section>`}
function showWelcome(){
 app.innerHTML=`<div class="welcome-page"><header class="welcome-nav"><div class="welcome-brand"><img src="/live-loom-icon.png" alt=""><strong>Live<span>Loom</span></strong></div><button data-welcome-login>Entrar</button></header><main class="welcome-main"><div class="welcome-copy"><p class="welcome-kicker">SEU ESTÚDIO DE CORTES</p><h1>Grandes momentos merecem ir mais longe.</h1><p>Transforme suas lives e vídeos em clipes prontos para compartilhar. Seu conteúdo, suas melhores histórias, em um só lugar.</p><div class="welcome-actions"><button class="primary" data-welcome-login>Começar agora <span aria-hidden="true">→</span></button><a href="#como-funciona">Conhecer o Live Loom</a></div><div class="welcome-platforms">KICK <span>•</span> TWITCH <span>•</span> YOUTUBE</div></div><div class="welcome-art" aria-hidden="true"></div></main><section class="welcome-features" id="como-funciona"><p class="welcome-kicker">FEITO PARA CRIADORES</p><h2>Da transmissão ao próximo corte.</h2><div><article><b>01</b><h3>Conecte sua live</h3><p>Adicione o link de uma transmissão pública e acompanhe pelo estúdio.</p></article><article><b>02</b><h3>Encontre momentos</h3><p>Use a IA para identificar trechos ou crie um corte manualmente.</p></article><article><b>03</b><h3>Compartilhe sua história</h3><p>Acesse seus clipes e baixe seus momentos favoritos.</p></article></div></section></div>`;
 app.querySelectorAll('[data-welcome-login]').forEach(button=>button.addEventListener('click',()=>{app.innerHTML='';window.mountCloudAccount?.(true)}));
}
function render(){
 if(!window.cloudSignedIn?.()){showWelcome(); return;}
 app.innerHTML=layout(page==='dashboard'?dashboard():page==='ao-vivo'?live():page==='cuts'?cutsPage():page==='videos'?videosPage():generic());
 if(page==='nuvem')window.mountCloudAccount?.();
 document.querySelectorAll('[data-video]').forEach(async video=>{
  const item=[...state.videos,...state.cuts].find(entry=>entry.id===video.dataset.video);
  if(item?.url){video.src=item.url;return}
  const blob=await getBlob(video.dataset.video);
  if(blob&&video.isConnected)video.src=URL.createObjectURL(blob);
 });
 if(page==='ao-vivo')refreshLive();
}

let dbp=new Promise((resolve,reject)=>{let r=indexedDB.open('clipflow-local',1);r.onupgradeneeded=()=>r.result.createObjectStore('media');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});async function putBlob(id,b){let db=await dbp;return new Promise((ok,no)=>{let t=db.transaction('media','readwrite');t.objectStore('media').put(b,id);t.oncomplete=ok;t.onerror=()=>no(t.error)})}async function getBlob(id){let db=await dbp;return new Promise((ok,no)=>{let r=db.transaction('media').objectStore('media').get(id);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}async function delBlob(id){const db=await dbp;return new Promise((resolve,reject)=>{const transaction=db.transaction('media','readwrite');transaction.oncomplete=resolve;transaction.onabort=()=>reject(transaction.error);transaction.objectStore('media').delete(id)})}
function modal(content){let x=document.createElement('div');x.className='modal-bg';x.innerHTML=`<div class="modal" role="dialog" aria-modal="true">${content}</div>`;x.addEventListener('click',e=>{if(e.target===x||e.target.closest('[data-close]'))x.remove()});document.body.append(x)}
function openDeleteDialog(trigger){
 const kind=trigger.dataset.kind==='cuts'?'cuts':'videos';
 const item=state[kind].find(entry=>entry.id===trigger.dataset.delete);
 if(!item)return;
 const label=kind==='cuts'?'clipe':'vídeo';
 const dialog=document.createElement('dialog');
 dialog.className='delete-dialog';
 dialog.setAttribute('aria-labelledby','delete-title');
 dialog.setAttribute('aria-describedby','delete-description');
 dialog.innerHTML=`<div class="delete-head">
  <span class="delete-symbol" aria-hidden="true">!</span>
  <button type="button" class="dialog-close" aria-label="Fechar" data-dismiss-delete>×</button>
 </div>
 <h2 id="delete-title">Excluir este ${label}?</h2>
 <p id="delete-description">${item.url?'O clipe será removido da galeria neste navegador.':'O arquivo será removido deste navegador. Essa ação é permanente.'}</p>
 <div class="delete-target"><span>${kind==='cuts'?'Clipe':'Vídeo'}</span><strong>${esc(item.name)}</strong></div>
 <p class="delete-error" role="alert" hidden></p>
 <form class="delete-actions">
  <button type="button" data-dismiss-delete autofocus>Cancelar</button>
  <button type="submit" class="danger">Excluir ${label}</button>
 </form>`;
 let deleting=false;
 dialog.addEventListener('cancel',event=>{if(deleting)event.preventDefault()});
 dialog.querySelectorAll('[data-dismiss-delete]').forEach(button=>button.addEventListener('click',()=>dialog.close()));
 dialog.addEventListener('close',()=>{
  dialog.remove();
  if(trigger.isConnected)trigger.focus();
  else ($('[data-cut][aria-pressed=true]')||$('#main-content'))?.focus();
 });
 dialog.querySelector('form').addEventListener('submit',async event=>{
  event.preventDefault();
  if(deleting)return;
  deleting=true;
  const controls=[...dialog.querySelectorAll('button')];
  controls.forEach(control=>control.disabled=true);
  const error=dialog.querySelector('.delete-error');
  error.hidden=true;
  try{
   if(!item.url)await delBlob(item.id);
   if(kind==='cuts'&&item.url)state.hiddenLiveCuts.push(item.id);
   state[kind]=state[kind].filter(entry=>entry.id!==item.id);
   if(selectedCutId===item.id)selectedCutId='';
   log(kind==='cuts'?'Clipe excluído':'Vídeo excluído');
   render();
   dialog.close();
   toast(kind==='cuts'?'Clipe excluído.':'Vídeo excluído.');
  }catch{
   error.textContent='Não foi possível excluir o arquivo. Tente novamente.';
   error.hidden=false;
   deleting=false;
   controls.forEach(control=>control.disabled=false);
   dialog.querySelector('.danger').focus();
  }
 });
 document.body.append(dialog);
 dialog.showModal();
}

app.addEventListener('click',async e=>{let link=e.target.closest('[data-page]');if(link){if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();if(link.dataset.openCut){selectedCutId=link.dataset.openCut;tab='todos'}go(link.dataset.page);return}let selected=e.target.closest('[data-select]');if(selected){const group=selected.parentElement,prior=group.querySelector('.on');if(group.dataset.group==='duration'){const duration=parseInt(selected.dataset.select,10);selected.disabled=true;try{if(['starting','recording'].includes(liveState))await api('/api/live/options',{duration});state.clipSeconds=duration;save()}catch(err){toast(err.message);return}finally{selected.disabled=false}}if(group.dataset.group==='sensitivity'&&['starting','recording'].includes(liveState)){selected.disabled=true;try{await api('/api/live/options',{sensitivity:selected.dataset.select})}catch(err){toast(err.message);return}finally{selected.disabled=false}}if(group.dataset.group==='format'&&['starting','recording'].includes(liveState)){selected.disabled=true;try{await api('/api/live/options',{scene:selected.dataset.select})}catch(err){toast(err.message);return}finally{selected.disabled=false}}if(group.dataset.group==='aspect'){const aspect=selected.dataset.select;if(aspect===state.aspect)return;selected.disabled=true;try{if(['starting','recording'].includes(liveState))await api('/api/live/aspect',{aspect});state.aspect=aspect;save()}catch(err){toast(err.message);return}finally{selected.disabled=false}}if(prior){prior.classList.remove('on');prior.setAttribute('aria-pressed','false')}selected.classList.add('on');selected.setAttribute('aria-pressed','true');return}let a=e.target.closest('[data-action]')?.dataset.action;if(a==='new')go('videos');if(a==='upload')$('#file')?.click();if(a==='dismiss'){state.dismissWhats=true;save();render()}if(a==='whatsapp'){if(!$('#phone').value||!$('#consent').checked)return toast('Informe o número e aceite o recebimento.');state.dismissWhats=true;save();render();toast('Preferência salva apenas neste navegador.')}if(a==='hideWelcome'){state.hideWelcome=true;save();render()}if(a==='watch'){let url=$('#liveUrl').value.trim(),watch=e.target.closest('[data-action=watch]');if(watch.disabled)return;watch.disabled=true;watch.textContent='Conectando…';try{const request=api('/api/live/start',{url,aspect:state.aspect,duration:state.clipSeconds,sensitivity:document.querySelector('[data-group=sensitivity] .on')?.dataset.select||'Média',scene:document.querySelector('[data-group=format] .on')?.dataset.select||'Automático',subtitles:$('#live-subtitles')?.checked!==false});setTimeout(refreshLive,100);await request;toast('Conectando à transmissão…');refreshLive()}catch(err){toast(err.message);refreshLive()}finally{watch.disabled=false;watch.textContent='◉  Assistir live'}}if(a==='sound'){const workspace=$('#live-workspace'),view=$('#live-embed'),img=$('#live-frame-image');if(view.classList.contains('hide')){let source=embedUrl(workspace.dataset.url);if(!source)return toast('Abra a live na plataforma para assistir com som.');const frame=document.createElement('iframe');frame.src=source;frame.title='Player da transmissão ao vivo';frame.allow='autoplay; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.className='embedded-live';view.replaceChildren(frame);view.classList.remove('hide');img.classList.add('hide');e.target.textContent='Ver prévia'}else{view.classList.add('hide');view.replaceChildren();img.classList.remove('hide');e.target.textContent='Assistir com som'}}if(a==='stopLive'){try{await api('/api/live/stop',{});refreshLive()}catch(err){toast(err.message)}}if(a==='clipLive'){try{let seconds=parseInt(document.querySelector('[data-group=duration] .on')?.textContent||'45',10);let c=await api('/api/live/clip',{seconds,aspect:state.aspect});state.cuts.unshift(c);log('Corte da live criado');toast('Corte criado em Meus cortes.');refreshLive()}catch(err){toast(err.message)}}if(a==='hours')modal(`<button data-close style="float:right">×</button><h2>Como as horas de live são contadas</h2><p class="muted">Você só gasta enquanto o Live Loom está gravando a live.</p><ol><li><strong>Conta só o tempo gravado</strong>Uma live de 10 h acompanhada do começo ao fim usa 10 h. Parou antes? Conta só até onde você parou.</li><li><strong>A vigia esperando não gasta</strong>Enquanto o streamer está offline, nada é descontado.</li><li><strong>Nunca passa do limite</strong>Se as horas acabarem no meio da live, o Live Loom para sozinho e avisa. Cada live vai até no máximo 12 h.</li><li><strong>Live que já acabou usa minutos de vídeo</strong>Uma live encerrada usa minutos de vídeo, não horas de live.</li></ol><button class="primary" data-close>Entendi</button>`);let t=e.target.closest('[data-tab]');if(t){tab=t.dataset.tab;render();document.querySelector('[data-tab][aria-pressed=true]')?.focus()}const pick=e.target.closest('[data-cut]');if(pick){selectedCutId=pick.dataset.cut;render();$('[data-cut][aria-pressed=true]')?.focus();return}const deletion=e.target.closest('[data-delete]');if(deletion){openDeleteDialog(deletion);return}let download=e.target.closest('[data-download]');if(download){let item=state.cuts.find(x=>x.id===download.dataset.download);if(item?.url){let a=document.createElement('a');a.href=item.url;a.download='corte-live.mp4';a.click();return}let blob=await getBlob(download.dataset.download);if(blob){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='corte.webm';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}}let edit=e.target.closest('[data-edit]');if(edit)editor(edit.dataset.edit)});
app.addEventListener('change',async e=>{if(e.target.id==='live-subtitles'&&['starting','recording'].includes(liveState)){try{await api('/api/live/options',{subtitles:e.target.checked})}catch(err){e.target.checked=!e.target.checked;toast(err.message)}}if(e.target.id==='file'&&e.target.files[0]){let f=e.target.files[0],id=crypto.randomUUID();try{await putBlob(id,f);state.videos.unshift({id,name:f.name,date:new Date().toLocaleString('pt-BR')});log('Vídeo adicionado: '+f.name);render();toast('Vídeo salvo no navegador.')}catch{toast('Não foi possível salvar o vídeo. Verifique o espaço disponível.')}}});app.addEventListener('submit',e=>{if(e.target.id==='settings'){e.preventDefault();state.name=new FormData(e.target).get('name').trim()||'caue';save();render();toast('Configurações salvas.')}});
async function editor(id){let blob=await getBlob(id);if(!blob)return toast('Arquivo não encontrado.');modal(`<h2>Criar corte manual</h2><p class="muted small">Selecione o trecho em segundos. O corte é gravado em tempo real no navegador.</p><video id="preview" controls style="width:100%;max-height:260px;background:#000"></video><div class="row"><label>Início (s) <input id="start" type="number" min="0" value="0" style="width:90px"></label><label>Fim (s) <input id="end" type="number" min="0" value="10" style="width:90px"></label></div><p id="edit-status" class="muted small"></p><div class="row"><button id="create-cut" class="primary">Criar corte</button><button data-close>Cancelar</button></div>`);let v=$('#preview');v.src=URL.createObjectURL(blob);v.onloadedmetadata=()=>{$('#end').value=Math.min(10,Math.floor(v.duration))};$('#create-cut').onclick=async()=>{let start=Number($('#start').value),end=Number($('#end').value);if(!(start>=0&&end>start&&end<=v.duration))return $('#edit-status').textContent='Escolha um intervalo válido dentro da duração do vídeo.';if(!v.captureStream||!window.MediaRecorder)return $('#edit-status').textContent='Seu navegador não oferece suporte à gravação deste corte.';let btn=$('#create-cut');btn.disabled=true;v.currentTime=start;await new Promise(ok=>v.addEventListener('seeked',ok,{once:true}));let stream=v.captureStream(),parts=[],rec=new MediaRecorder(stream);rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};rec.onstop=async()=>{let id=crypto.randomUUID();await putBlob(id,new Blob(parts,{type:rec.mimeType}));state.cuts.unshift({id,name:'Corte manual',date:new Date().toLocaleString('pt-BR')});log('Corte manual criado');document.querySelector('.modal-bg')?.remove();go('cuts');toast('Corte criado.');};rec.start();await v.play();$('#edit-status').textContent='Gravando corte… mantenha esta janela aberta.';let timer=setInterval(()=>{if(v.currentTime>=end||v.ended){clearInterval(timer);v.pause();rec.stop();stream.getTracks().forEach(t=>t.stop())}},100)};}
async function api(url,body){let r=await fetch(url,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});let data=await r.json();if(!r.ok)throw Error(data.error||'Erro no servidor');return data}
function embedUrl(value){try{const u=new URL(value),h=u.hostname.toLowerCase(),parts=u.pathname.split('/').filter(Boolean);if(['kick.com','www.kick.com'].includes(h)&&/^[a-z0-9_]+$/i.test(parts[0]||''))return 'https://player.kick.com/'+encodeURIComponent(parts[0])+'?autoplay=false';if(['twitch.tv','www.twitch.tv','m.twitch.tv'].includes(h)&&/^[a-z0-9_]+$/i.test(parts[0]||''))return 'https://player.twitch.tv/?channel='+encodeURIComponent(parts[0])+'&parent='+encodeURIComponent(location.hostname)+'&autoplay=false';if(['youtube.com','www.youtube.com','m.youtube.com','youtu.be'].includes(h)){let id=h==='youtu.be'?parts[0]:(parts[0]==='live'||parts[0]==='embed'?parts[1]:u.searchParams.get('v'));if(id&&/^[a-zA-Z0-9_-]{11}$/.test(id))return 'https://www.youtube.com/embed/'+id+'?autoplay=0'}return null}catch{return null}}
let lastFrameAt=0,frameLoading=false;
function updatePlayer(s){const workspace=$('#live-workspace'),help=$('#live-idle-help'),status=$('#live-status');if(!workspace)return;let syncChanged=false;for(const item of (s.ai?.clips||[])){if(!state.hiddenLiveCuts.includes(item.id)&&!state.cuts.some(x=>x.id===item.id)){state.cuts.unshift(item);syncChanged=true}}if(syncChanged)save();const active=['starting','recording'].includes(s.status)&&s.url;workspace.classList.toggle('hide',!active);if(help)help.classList.toggle('hide',!!active);if(status)status.classList.toggle('hide',!!active);if(!active){workspace.dataset.url='';return}const url=new URL(s.url);if(workspace.dataset.url!==s.url){workspace.dataset.url=s.url;const player=$('#live-embed');player.replaceChildren();player.classList.add('hide');$('#live-frame-image').classList.remove('hide');const btn=document.querySelector('[data-action=sound]');if(btn)btn.textContent='Assistir com som';$('#open-platform').href=s.url;$('#open-platform').textContent='Abrir na '+(url.hostname.includes('kick')?'Kick':url.hostname.includes('twitch')?'Twitch':'YouTube');$('#live-channel').textContent=url.pathname.split('/').filter(Boolean)[0]||'Live';$('#live-platform').textContent=' · '+(url.hostname.includes('kick')?'Kick':url.hostname.includes('twitch')?'Twitch':'YouTube');lastFrameAt=0}if(s.status==='recording'&&Date.now()-lastFrameAt>=3000&&!frameLoading&&!$('#live-frame-image').classList.contains('hide')){const img=$('#live-frame-image');frameLoading=true;img.onload=()=>{frameLoading=false;img.classList.add('frame-ready')};img.onerror=()=>{frameLoading=false};img.src='/api/live/frame?t='+Date.now();lastFrameAt=Date.now()}const ai=s.ai||{};const labels={rendering:'● IA editando',analyzing:'● IA analisando',waiting:'● IA aguardando',error:'● IA indisponível',unconfigured:'● IA não configurada'};$('#ai-badge').textContent=s.status==='starting'?'● Conectando':(labels[ai.state]||'● Capturando');$('#live-meta').textContent=(s.segments||0)+' segmentos recebidos · '+(ai.clips?.length||0)+' clipes da IA';$('#live-ai-message').textContent=ai.message||'Iniciando captura…';const items=(ai.clips||[]).filter(item=>!state.hiddenLiveCuts.includes(item.id));$('#ai-count').textContent=items.length+' prontos';const list=$('#ai-clips'),signature=items.map(x=>x.id).join(',');if(list.dataset.signature!==signature){list.dataset.signature=signature;list.replaceChildren();if(!items.length){const empty=document.createElement('div');empty.className='tile empty tiny';empty.textContent='Os clipes selecionados pela IA aparecerão aqui.';list.appendChild(empty)}for(const item of items){const card=document.createElement('article');card.className='ai-clip';const video=document.createElement('video');video.controls=true;video.preload='metadata';video.src=item.url;video.setAttribute('aria-label','Clipe: '+item.name);const title=document.createElement('b');title.textContent=item.name;const detail=document.createElement('span');detail.className='tiny muted';detail.textContent=item.hasSubtitles?'Legenda gerada pela IA':'Sem legenda automática';const link=document.createElement('a');link.href=item.url;link.download='clipe.mp4';link.className='link tiny';link.textContent='Baixar';card.append(video,title,detail,link);list.appendChild(card)}}}
async function refreshLive(){let el=$('#live-status');if(!el)return;try{let s=await api('/api/live/status');if(!document.body.contains(el))return;liveState=s.status;if(s.aspect&&state.aspect!==s.aspect){state.aspect=s.aspect;save();const group=document.querySelector('[data-group=aspect]');if(group)group.querySelectorAll('button').forEach(b=>{const active=b.dataset.select===s.aspect;b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))})}updatePlayer(s);let messages={idle:'Nenhuma transmissão em captura.',connecting:'Buscando a transmissão na plataforma…',starting:'Conectando à live…',recording:'Live em captura.',stopping:'Encerrando captura…',stopped:'Captura encerrada.',error:s.error||'Erro na captura.'};const message=messages[s.status]||s.status;if(el.textContent!==message)el.textContent=message}catch(e){el.textContent='Servidor de captura indisponível.'}}
setInterval(()=>{if(page==='ao-vivo')refreshLive()},3000);
render();
