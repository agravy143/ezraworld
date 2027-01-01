/* Local recorded narration: use Mama clips when a complete matching sequence exists.
   Prior recorded voice remains a fallback until the migration is complete. Never use device TTS. */
(()=>{"use strict";
let ava=null,mama=null,seq=0,player=null;
const normalize=t=>String(t||"").toLowerCase().replace(/[^a-z0-9' ]+/g," ").replace(/ +/g," ").trim();
const read=p=>fetch(p).then(r=>r.ok?r.json():null).catch(()=>null);
const ready=Promise.all([read("audio/voice/manifest.json"),read("assets/voice/mama-v24.json")]).then(([a,m])=>{
if(a?.voice==="en-US-AvaNeural")ava=a;
if(m?.voice_id==="BSlGeeEnghmJXYj1abQN")mama=m.phrases;
return ava||mama;});
function stop(){seq++;if(player){player.pause();player=null;}}
function walk(text,lookup){let key=normalize(text);if(!key)return null;let direct=lookup(key);if(direct)return [direct];const words=key.split(" "),memo=new Map();
function visit(i){if(i===words.length)return [];if(memo.has(i))return memo.get(i);for(let n=Math.min(64,words.length-i);n>=1;n--){const p=lookup(words.slice(i,i+n).join(" "));if(!p)continue;const rest=visit(i+n);if(rest!==null){const result=[p,...rest];memo.set(i,result);return result;}}memo.set(i,null);return null;}return visit(0);}
function plan(text){let result=mama&&walk(text,k=>mama[k]);if(result?.length)return result;return ava&&walk(text,k=>{const v=ava.s[k]||ava.w[k];return v?"audio/voice/"+v[0]:null;});}
async function say(text,{force=false,onMissing=()=>{}}={}){stop();if(!force&&window.EzraVoice?.enabled===false)return false;const token=seq;await ready;if(token!==seq)return false;const paths=plan(text);if(!paths?.length){onMissing();return false;}for(const file of paths){if(token!==seq)return false;await new Promise(resolve=>{const a=new Audio(file);player=a;a.volume=.78;a.onended=a.onerror=resolve;a.play().catch(resolve);});}if(token===seq)player=null;return true;}
window.EzraRecorded={say,stop,ready,available:async t=>{await ready;return !!plan(t)},usesMama:async t=>{await ready;return !!(mama&&walk(t,k=>mama[k]));}};
window.addEventListener("pagehide",stop);document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
})();
