/* EzraWorld: local, pre-rendered spoken clips. No browser speech synthesis,
   network voice service, or account is required. Voice is optional. */
(() => {
"use strict";
const KEY="ezraNature.voice";
let enabled=true,ctx=null,source=null,htmlAudio=null,seq=0;
try{enabled=localStorage.getItem(KEY)!=="off"}catch(_){}
const buffers=new Map();
function render(){document.querySelectorAll("[data-voice-toggle],#voiceToggle").forEach(b=>{b.textContent=enabled?"🔊 Voice on":"🔇 Voice off";b.setAttribute("aria-pressed",String(enabled));b.setAttribute("aria-label",enabled?"Turn automatic narration off":"Turn automatic narration on");});}
function unlock(){
 if(!ctx){try{const C=window.AudioContext||window.webkitAudioContext;if(C)ctx=new C()}catch(_){}}
 if(ctx&&ctx.state!=="running")ctx.resume().catch(()=>{});
 return ctx;
}
function stop(){seq++;if(source){try{source.stop();source.disconnect()}catch(_){}source=null;}if(htmlAudio){htmlAudio.pause();htmlAudio=null;}}
function canPlay(id){return /^[a-z][a-z0-9-]*$/i.test(String(id));}
function url(id){return "assets/voice/"+id+".mp3";}
async function play(id,force=false){
 stop();if((!enabled&&!force)||!canPlay(id))return;
 const token=seq;const c=unlock();
 try{
  if(c){
   let b=buffers.get(id);
   if(!b){const r=await fetch(url(id),{cache:"force-cache"});if(!r.ok)throw Error("Voice clip unavailable");b=await c.decodeAudioData(await r.arrayBuffer());if(buffers.size>=12)buffers.delete(buffers.keys().next().value);buffers.set(id,b);}
   if(seq!==token)return;
   // Context has already been unlocked by the first gesture.
   if(c.state!=="running")await c.resume();
   if(seq!==token)return;
   source=c.createBufferSource();source.buffer=b;const gain=c.createGain();gain.gain.value=.82;source.connect(gain);gain.connect(c.destination);source.start();
  }else{
   htmlAudio=new Audio(url(id));htmlAudio.volume=.82;await htmlAudio.play();
  }
 }catch(_){/* Keep gameplay working even if a device blocks playback. */}
}
function set(v){enabled=!!v;try{localStorage.setItem(KEY,enabled?"on":"off")}catch(_){}if(!enabled)stop();render();}
for(const event of ["pointerdown","touchend","keydown","click"])document.addEventListener(event,unlock,{capture:true,passive:true});
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
window.addEventListener("pagehide",stop);
window.EzraVoice={play,replay:id=>play(id,true),stop,unlock,set,get enabled(){return enabled}};
for(const b of document.querySelectorAll("[data-voice-toggle],#voiceToggle"))b.addEventListener("click",()=>{set(!enabled);if(enabled&&b.dataset.welcome)play(b.dataset.welcome);});
render();
})();
