/* A single pre-rendered warm narrator, playable in individual phrases. No robotic browser TTS. */
(()=>{"use strict";
const parts={welcome:[0,10],locked:[10,18],ready:[18,24],hatch:[24,30],adopt:[30,35],care:[35,43],pet:[43,47],feed:[47,51],play:[51,55],wash:[55,59],crack:[59,63],success:[63,68]};
let context,buffer,pending,source,token=0;
function stop(){token++;if(source){try{source.stop();source.disconnect()}catch(_){}source=null;}}
function unlock(){try{const C=window.AudioContext||window.webkitAudioContext;if(C){context ||= new C();if(context.state!=="running")context.resume().catch(()=>{});if(!pending)pending=fetch("assets/hatchery-narration-v19.mp3?v=19").then(r=>{if(!r.ok)throw Error("Audio unavailable");return r.arrayBuffer()}).then(a=>context.decodeAudioData(a)).then(b=>buffer=b).catch(()=>{pending=null;});}}catch(_){}}
async function play(key,force=false){stop();window.EzraVoice?.stop();if(!force&&window.EzraVoice?.enabled===false)return;const part=parts[key]||parts.success,seq=token;unlock();if(!context)return;await pending;if(seq!==token||!buffer)return;try{if(context.state!=="running")await context.resume();if(seq!==token)return;source=context.createBufferSource();source.buffer=buffer;const gain=context.createGain();gain.gain.value=.72;source.connect(gain).connect(context.destination);source.start(0,part[0],part[1]-part[0]);}catch(_){}}
document.addEventListener("pointerdown",unlock,{capture:true,passive:true});document.addEventListener("keydown",unlock,{capture:true});document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});window.addEventListener("pagehide",stop);
window.EzraHatcheryVoice={play,stop,unlock};
})();
