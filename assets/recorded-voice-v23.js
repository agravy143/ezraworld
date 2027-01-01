/* Only recorded en-US-AvaNeural manifest clips; never use device TTS. */
(()=>{"use strict";
let manifest=null,seq=0,player=null;const normalize=t=>String(t||"").toLowerCase().replace(/[^a-z0-9' ]+/g," ").replace(/ +/g," ").trim();
const ready=fetch("audio/voice/manifest.json").then(r=>r.ok?r.json():null).then(m=>{if(m?.voice==="en-US-AvaNeural")manifest=m;return manifest}).catch(()=>null);
function stop(){seq++;if(player){player.pause();player=null;}}
function plan(text,m){let key=normalize(text);if(m.s[key])return [m.s[key][0]];if(m.w[key])return [m.w[key][0]];let words=key.split(" "),paths=[];for(let i=0;i<words.length;){let found=false;for(let n=Math.min(14,words.length-i);n>=1;n--){let k=words.slice(i,i+n).join(" "),v=m.s[k]||m.w[k];if(v){paths.push(v[0]);i+=n;found=true;break;}}if(!found)return null;}return paths;}
async function say(text,{force=false,onMissing=()=>{}}={}){stop();if(!force&&window.EzraVoice?.enabled===false)return false;let token=seq,m=await ready;if(token!==seq)return false;let paths=m&&plan(text,m);if(!paths?.length){onMissing();return false;}for(const file of paths){if(token!==seq)return false;await new Promise(resolve=>{const a=new Audio("audio/voice/"+file);player=a;a.volume=.78;a.onended=a.onerror=resolve;a.play().catch(resolve);});}if(token===seq)player=null;return true;}
window.EzraRecorded={say,stop,ready,available:async t=>{let m=await ready;return !!(m&&plan(t,m));}};
window.addEventListener("pagehide",stop);document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
})();
