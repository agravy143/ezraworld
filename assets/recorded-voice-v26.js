/* Recorded Mama narration. One shared queue for the whole site.
   Never use device speech synthesis or require API credentials in the game. */
(()=>{"use strict";
let legacy=null,mama24=null,mama26=null,clipMap=null,missingMap=null,epoch=0,ctx=null,active=null,htmlAudio=null,resolveActive=null,unlocked=false,pausedByHide=false,currentText="";
const cache=new Map(),missingTried=new Set();
const normalize=t=>String(t||"").toLowerCase().replace(/’/g,"'").replace(/[^a-z0-9' ]+/g," ").replace(/'(?=\s|$)/g,"").replace(/ +/g," ").trim();
const read=p=>fetch(p).then(r=>r.ok?r.json():null).catch(()=>null);
const ready=Promise.all([
  read("audio/voice/manifest.json"),
  read("assets/voice/mama-v24.json?v=29"),
  read("assets/mama-v26.json"),
  read("assets/narration-map-v27.json?v=29"),
  read("missing_narration_lines.json?v=29")
]).then(([a,m,n,c,miss])=>{
  legacy=a;mama24=m?.phrases||{};mama26=n?.phrases||{};clipMap=c?.clips||{};
  missingMap={};
  for(const row of (Array.isArray(miss)?miss:[])){if(row?.text&&row?.target_path)missingMap[normalize(row.text)]=row.target_path;}
  return true;
});
function unlock(){
  try{
    const C=window.AudioContext||window.webkitAudioContext;
    if(C){ctx ||= new C();if(ctx.state!=="running")ctx.resume().catch(()=>{});}
    if(!htmlAudio){htmlAudio=new Audio();htmlAudio.preload="auto";htmlAudio.setAttribute("playsinline","");htmlAudio.playsInline=true;}
    unlocked=true;
  }catch(_){}
}
for(const evt of ["pointerdown","touchend","keydown","click"])document.addEventListener(evt,unlock,{capture:true,passive:true});
function haltPlayback(){
  if(active){try{active.stop();active.disconnect()}catch(_){}active=null;}
  if(htmlAudio){try{htmlAudio.pause();htmlAudio.removeAttribute("src");htmlAudio.load();}catch(_){}}
  if(resolveActive){resolveActive();resolveActive=null;}
}
function stop(){epoch++;pausedByHide=false;currentText="";haltPlayback();}
const nums={"0":"zero","1":"one","2":"two","3":"three","4":"four","5":"five","6":"six","7":"seven","8":"eight","9":"nine","10":"ten","11":"eleven","12":"twelve","13":"thirteen","14":"fourteen","15":"fifteen","16":"sixteen","17":"seventeen","18":"eighteen","19":"nineteen","20":"twenty","25":"twenty five","30":"thirty","48":"forty eight","52":"fifty two","60":"sixty","66":"sixty six","80":"eighty","99":"ninety nine"};
function walk(text,lookup){let key=normalize(text);if(!key)return [];const words=key.split(" "),memo=new Map();function visit(i){if(i===words.length)return [];if(memo.has(i))return memo.get(i);for(let n=Math.min(80,words.length-i);n>=1;n--){const k=words.slice(i,i+n).join(" "),p=lookup(k);if(!p)continue;let rest=visit(i+n);if(rest!==null){let result=[p,...rest];memo.set(i,result);return result;}}memo.set(i,null);return null;}return visit(0);}
const getMama=k=>mama26?.[k]||mama24?.[k]||mama26?.[nums[k]]||mama24?.[nums[k]];
function clipFor(text){const key=normalize(text);return clipMap?.[key]||null;}
function plan(text){
  let key=normalize(text),p=walk(key,getMama);
  if(p?.length)return {items:p,mama:true};
  key=key.split(" ").map(w=>nums[w]||w).join(" ");
  p=walk(key,getMama);
  if(p?.length)return {items:p,mama:true};
  const clip=clipFor(text);
  if(clip)return {items:[clip],mama:true,clip:true};
  p=legacy&&walk(text,k=>{let v=legacy.s?.[k]||legacy.w?.[k];return v?"audio/voice/"+v[0]:null;});
  if(p?.length)return {items:p,mama:true,legacy:true};
  p=legacy&&walk(key,k=>{let v=legacy.s?.[k]||legacy.w?.[k];return v?"audio/voice/"+v[0]:null;});
  return p?.length?{items:p,mama:true,legacy:true}:null;
}
async function fetchBytes(path){
  let p=cache.get("raw:"+path);
  if(!p){
    p=fetch(path,{cache:"force-cache"}).then(r=>{if(!r.ok)throw Error("Voice unavailable");return r.arrayBuffer()}).then(b=>{if(!b||b.byteLength<16)throw Error("Voice unavailable");return b;});
    cache.set("raw:"+path,p);
    p.catch(()=>cache.delete("raw:"+path));
  }
  return p;
}
async function buffer(path){
  if(!ctx)return null;
  let p=cache.get(path);
  if(!p){
    p=fetchBytes(path).then(b=>ctx.decodeAudioData(b.slice(0)));
    cache.set(path,p);
    if(cache.size>80)cache.delete(cache.keys().next().value);
    p.catch(()=>cache.delete(path));
  }
  return p;
}
function playBuffer(buf,start=0,duration=null){
  return new Promise(resolve=>{
    resolveActive=resolve;
    const s=ctx.createBufferSource(),g=ctx.createGain();
    g.gain.value=.78;s.buffer=buf;s.connect(g).connect(ctx.destination);active=s;
    s.onended=()=>{if(active===s)active=null;if(resolveActive===resolve)resolveActive=null;resolve();};
    if(duration==null)s.start(0);
    else s.start(0,start,Math.max(0.05,Math.min(duration,buf.duration-start)));
  });
}
function playHtml(path){
  return new Promise(resolve=>{
    resolveActive=resolve;
    if(!htmlAudio){htmlAudio=new Audio();htmlAudio.setAttribute("playsinline","");htmlAudio.playsInline=true;}
    const a=htmlAudio;a.volume=.78;a.src=path;
    const done=()=>{a.onended=a.onerror=null;if(resolveActive===resolve)resolveActive=null;resolve();};
    a.onended=a.onerror=done;
    a.play().catch(done);
  });
}
async function outputReady(){
  unlock();
  if(!ctx)return false;
  try{if(ctx.state!=="running")await ctx.resume();}catch(_){}
  return ctx.state==="running";
}
async function playItem(part,token){
  if(token!==epoch)return false;
  const path=Array.isArray(part)?part[0]:part;
  await fetchBytes(path);
  if(token!==epoch)return false;
  if(!await outputReady())return token===epoch;
  if(Array.isArray(part)){
    const [,start,duration]=part;
    const b=await buffer(path);if(token!==epoch)return false;
    await playBuffer(b,start,duration);return token===epoch;
  }
  try{
    const b=await buffer(path);if(token!==epoch)return false;
    await playBuffer(b);return token===epoch;
  }catch(_){}
  await playHtml(path);return token===epoch;
}
async function say(text,{force=false,onMissing=()=>{},onStart=()=>{}}={}){
  stop();
  if(!force&&window.EzraVoice?.enabled===false)return false;
  unlock();
  const token=epoch;currentText=String(text||"");
  await ready;if(token!==epoch)return false;
  let p=plan(text);
  if(!p){
    const guess=missingMap?.[normalize(text)];
    if(guess&&clipMap?.[normalize(text)]) p={items:[clipMap[normalize(text)]],mama:true,clip:true};
  }
  if(!p){onMissing();return false;}
  try{
    const paths=[...new Set(p.items.map(x=>Array.isArray(x)?x[0]:x))];
    await Promise.allSettled(paths.map(fetchBytes));
    if(ctx){
      await Promise.allSettled(paths.map(buffer));
      const next=paths[0];if(next)buffer(next).catch(()=>{});
    }
    if(token!==epoch)return false;
    onStart();
    for(const part of p.items){if(token!==epoch)return false;await playItem(part,token);}
    if(token===epoch)currentText="";
    return token===epoch;
  }catch(_){if(token===epoch)onMissing();return false;}
}
async function playFile(path,{force=false,onMissing=()=>{},onStart=()=>{}}={}){
  stop();
  if(!force&&window.EzraVoice?.enabled===false)return false;
  if(!path){onMissing();return false;}
  unlock();
  const token=epoch;
  try{
    await fetchBytes(path).catch(()=>null);
    if(ctx){await buffer(path).catch(()=>null);}
    if(token!==epoch)return false;
    onStart();
    await playItem(path,token);
    return token===epoch;
  }catch(_){if(token===epoch)onMissing();return false;}
}
window.EzraRecorded={
  say,stop,ready,unlock,playFile,
  prefetch:async t=>{await ready;let p=plan(t);if(ctx&&p)await Promise.allSettled([...new Set(p.items.map(x=>Array.isArray(x)?x[0]:x))].map(buffer));},
  available:async t=>{await ready;return !!plan(t)},
  usesMama:async t=>{await ready;return !!plan(t)?.mama;},
  planText:async t=>{await ready;return plan(t)},
  get playing(){return !!(active||(htmlAudio&&!htmlAudio.paused&&htmlAudio.src));},
  get unlocked(){return unlocked;},
  get current(){return currentText;}
};
window.addEventListener("pagehide",stop);
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){
    pausedByHide=!!(active||(htmlAudio&&!htmlAudio.paused));
    try{ctx?.suspend?.();}catch(_){}
    try{if(htmlAudio&&!htmlAudio.paused)htmlAudio.pause();}catch(_){}
  }else{
    unlock();
    try{ctx?.resume?.();}catch(_){}
    if(pausedByHide&&htmlAudio&&htmlAudio.src){htmlAudio.play().catch(()=>{});}
    pausedByHide=false;
  }
});
window.addEventListener("pageshow",()=>{unlock();try{ctx?.resume?.();}catch(_){}});
})();
