/* Compatibility for the existing learning pages: one recorded voice owner, no device TTS. */
(()=>{"use strict";
let seq=0,playing=false,duck=null,stats={played:0,fails:0,last:null},ready=false;
window.EzraRecorded.ready.then(()=>ready=true);
function stop(){seq++;window.EzraRecorded.stop();playing=false;if(duck){try{duck(false)}catch(_){}duck=null;}}
function play(t,o={}){stop();const token=seq;playing=true;duck=o.duck||null;if(duck)duck(true);stats.last=t;
window.EzraRecorded.say(t,{force:true,onStart:()=>{if(token===seq)o.onstart?.();}}).then(ok=>{if(token!==seq)return;playing=false;if(duck){duck(false);duck=null;}if(ok)stats.played++;else stats.fails++;o.onend?.(ok);});return true;}
window.EZClips={play,stop,prefetch:t=>window.EzraRecorded.prefetch?.(t),canPlay:()=>ready,plan:()=>null,ready:()=>ready,whenReady:cb=>window.EzraRecorded.ready.then(cb),unlock:()=>window.EzraRecorded.unlock?.(),ctx:()=>null,norm:t=>String(t).toLowerCase(),stats:()=>({...stats}),playing:()=>playing,current:()=>playing?{text:stats.last}:null};
})();
