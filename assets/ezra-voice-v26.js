/* EzraWorld: local, pre-rendered spoken clips. No browser speech synthesis,
   network voice service, or account is required. Voice is optional. */
(() => {
"use strict";
const KEY="ezraNature.voice";
let enabled=true,ctx=null,source=null,htmlAudio=null,seq=0,cityUtterance=null;
const cityText={landmark10:"City Science Plaza. Cities can save energy, keep roads safe and create green spaces for wildlife.", "z10-0":"Solar station. Solar panels use sunlight to make electricity without burning fuel. A sunny day makes which energy source especially useful? Choice one: solar panels. Choice two: a gasoline engine. Choice three: a coal furnace.", "z10-1":"Safe crossing. A red traffic light means stop. Look and listen before crossing with an adult. What should you do when the walking signal is red? Choice one: wait safely. Choice two: run across. Choice three: close your eyes.", "z10-2":"Recycling center. Clean cardboard can be recycled into new paper products. Where should clean cardboard go? Choice one: paper recycling. Choice two: the river. Choice three: a road.", "z10-3":"City garden. Plants shade streets and provide shelter and food for insects. Why do cities benefit from planting trees? Choice one: they cool streets and shelter animals. Choice two: they make more traffic. Choice three: they remove every cloud."};
try{enabled=localStorage.getItem(KEY)!=="off"}catch(_){}
const buffers=new Map();
function render(){document.querySelectorAll("[data-voice-toggle],#voiceToggle").forEach(b=>{b.textContent=enabled?"🔊 Voice on":"🔇 Voice off";b.setAttribute("aria-pressed",String(enabled));b.setAttribute("aria-label",enabled?"Turn automatic narration off":"Turn automatic narration on");});}
function unlock(){
 if(!ctx){try{const C=window.AudioContext||window.webkitAudioContext;if(C)ctx=new C()}catch(_){}}
 if(ctx&&ctx.state!=="running")ctx.resume().catch(()=>{});
 return ctx;
}
function stop(){seq++;window.EzraRecorded?.stop();if(source){try{source.stop();source.disconnect()}catch(_){}source=null;}if(htmlAudio){htmlAudio.pause();htmlAudio=null;}}
function canPlay(id){return /^[a-z][a-z0-9-]*$/i.test(String(id));}
function url(id){return "assets/voice/"+id+".mp3";}
async function play(id,force=false){
 stop();if((!enabled&&!force)||!canPlay(id))return;
 const token=seq;const c=unlock();const generic={g0:"Welcome to EzraWorld. Choose a discovery and explore.",g1:"Choose an island.",g2:"Find a new discovery.",g3:"Open your journal.",g4:"Choose an answer.",g5:"That is correct.",g6:"We will try a different question later.",g7:"You mastered every discovery on this island."};
 const data=window.EzraWorldData?.zones,landmark=id.match(/^landmark(\d+)$/),discovery=id.match(/^z(\d+)-(\d+)$/);let text=generic[id]||cityText[id];
 if(landmark&&data?.[+landmark[1]]?.landmark){const a=data[+landmark[1]].landmark;text=a.name+". "+a.fact;}
 if(discovery&&data?.[+discovery[1]]?.items[+discovery[2]]){let a=data[+discovery[1]].items[+discovery[2]];text=a[1]+". "+a[2];}
 if(text&&window.EzraRecorded){let used=await window.EzraRecorded.say(text,{force});if(used||token!==seq)return;}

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
 }catch(_){if(seq===token&&cityText[id])console.info("Recorded Ava clip unavailable",id);}
}
function set(v){enabled=!!v;try{localStorage.setItem(KEY,enabled?"on":"off")}catch(_){}if(!enabled)stop();render();}
for(const event of ["pointerdown","touchend","keydown","click"])document.addEventListener(event,unlock,{capture:true,passive:true});
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
window.addEventListener("pagehide",stop);
window.EzraVoice={play,replay:id=>play(id,true),stop,unlock,set,get enabled(){return enabled}};
for(const b of document.querySelectorAll("[data-voice-toggle],#voiceToggle"))b.addEventListener("click",()=>{set(!enabled);if(enabled&&b.dataset.welcome)play(b.dataset.welcome);});
render();
})();
