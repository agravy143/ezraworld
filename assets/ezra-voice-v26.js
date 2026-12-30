/* EzraWorld: local, pre-rendered spoken clips. No browser speech synthesis,
   network voice service, or account is required. Voice is optional. */
(() => {
"use strict";
const KEY="ezraNature.voice";
let enabled=true,seq=0;
const cityText={landmark10:"City Science Plaza. Cities can save energy, keep roads safe and create green spaces for wildlife.", "z10-0":"Solar station. Solar panels use sunlight to make electricity without burning fuel. A sunny day makes which energy source especially useful? Choice one: solar panels. Choice two: a gasoline engine. Choice three: a coal furnace.", "z10-1":"Safe crossing. A red traffic light means stop. Look and listen before crossing with an adult. What should you do when the walking signal is red? Choice one: wait safely. Choice two: run across. Choice three: close your eyes.", "z10-2":"Recycling center. Clean cardboard can be recycled into new paper products. Where should clean cardboard go? Choice one: paper recycling. Choice two: the river. Choice three: a road.", "z10-3":"City garden. Plants shade streets and provide shelter and food for insects. Why do cities benefit from planting trees? Choice one: they cool streets and shelter animals. Choice two: they make more traffic. Choice three: they remove every cloud."};
try{enabled=localStorage.getItem(KEY)!=="off"}catch(_){}
function render(){document.querySelectorAll("[data-voice-toggle],#voiceToggle").forEach(b=>{b.textContent=enabled?"🔊 Voice on":"🔇 Voice off";b.setAttribute("aria-pressed",String(enabled));b.setAttribute("aria-label",enabled?"Turn automatic narration off":"Turn automatic narration on");});}
function unlock(){window.EzraRecorded?.unlock?.();}
function stop(){seq++;window.EzraRecorded?.stop();}
function canPlay(id){return /^[a-z][a-z0-9-]*$/i.test(String(id));}
function url(id){return "assets/voice/"+id+".mp3";}
function textFor(id){
 const generic={g0:"Welcome to EzraWorld. Choose a discovery and explore.",g1:"Choose an island.",g2:"Find a new discovery.",g3:"Open your journal.",g4:"Choose an answer.",g5:"That is correct.",g6:"We will try a different question later.",g7:"You mastered every discovery on this island."};
 const data=window.EzraWorldData?.zones,landmark=id.match(/^landmark(\d+)$/),discovery=id.match(/^z(\d+)-(\d+)$/);
 let text=generic[id]||cityText[id]||"";
 if(landmark&&data?.[+landmark[1]]?.landmark){const a=data[+landmark[1]].landmark;text=a.name+". "+a.fact;}
 if(discovery&&data?.[+discovery[1]]?.items[+discovery[2]]){let a=data[+discovery[1]].items[+discovery[2]];text=a[1]+". "+a[2];}
 return text;
}
async function play(id,force=false){
 stop();if((!enabled&&!force)||!canPlay(id))return;
 const token=seq;unlock();
 const text=textFor(id);
 if(text&&window.EzraRecorded){
  const used=await window.EzraRecorded.say(text,{force});
  if(used||token!==seq)return;
 }
 if(token!==seq)return;
 await window.EzraRecorded?.playFile(url(id),{force,onMissing:()=>{}});
}
function set(v){enabled=!!v;try{localStorage.setItem(KEY,enabled?"on":"off")}catch(_){}if(!enabled)stop();render();}
for(const event of ["pointerdown","touchend","keydown","click"])document.addEventListener(event,unlock,{capture:true,passive:true});
window.EzraVoice={play,replay:id=>play(id,true),stop,unlock,set,get enabled(){return enabled}};
for(const b of document.querySelectorAll("[data-voice-toggle],#voiceToggle"))b.addEventListener("click",()=>{set(!enabled);if(enabled&&b.dataset.welcome)play(b.dataset.welcome);});
render();
})();
