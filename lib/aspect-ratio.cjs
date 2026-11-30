const RATIOS = ['16:9', '9:16'];
function validateAspect(value){if(!RATIOS.includes(value))throw new Error('Escolha o formato 16:9 ou 9:16.');return value}
function videoFilter(value){validateAspect(value);const [w,h]=value==='9:16'?[720,1280]:[1280,720];return `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},setsar=1`}
function encodingArgs(value){return ['-vf',videoFilter(value),'-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart']}
module.exports={validateAspect,videoFilter,encodingArgs};
