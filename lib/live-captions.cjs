const fs = require('node:fs/promises');
const path = require('node:path');
const {randomUUID} = require('node:crypto');
const {transcribe} = require('./gemini-request.cjs');

function wordsInClip(words, start, duration) {
 return (words || []).filter(word => word.text?.trim() && word.end > start && word.start < start + duration);
}

async function transcribeClip(runFile, source, config, start, duration, input = ['-i', source]) {
 if (!config.GEMINI_API_KEY) return [];
 const audio = path.join(path.dirname(source), randomUUID() + '.mp3');
 try {
  await runFile('ffmpeg', ['-hide_banner','-loglevel','error','-y',...input,'-ss',String(start),
   '-t',String(duration),'-map','0:a:0','-ac','1','-ar','16000','-b:a','48k',audio]);
  const words = await transcribe(audio, config, duration);
  return words.map(word => ({...word, start: word.start + start, end: word.end + start}));
 } catch {
  return [];
 } finally {
  await fs.unlink(audio).catch(() => {});
 }
}

module.exports = {wordsInClip, transcribeClip};
