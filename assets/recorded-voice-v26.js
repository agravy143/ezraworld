/* Recorded Mama narration. One shared queue for the whole site.
   Never use device speech synthesis or require API credentials in the game.
   Every multi-word line plays as one full Mama clip, or as full sentence clips
   chained with a short natural pause. Single-word clips are never stitched
   together to speak a multi-word line. */
(()=>{"use strict";
let islandLines=new Set(),islandSentences=new Set(),legacy=null,mama24=null,mama26=null,clipMap=null,missingMap=null,epoch=0,ctx=null,active=null,htmlAudio=null,resolveActive=null,unlocked=false,pausedByHide=false,currentText="";
const cache=new Map(),missingTried=new Set();
const SENTENCE_GAP=0.25;
const ISLAND_STITCH_FALLBACK=false; /* All Island Explorer sentences are recorded; never stitch multi-word lines. */
const normalize=t=>String(t||"").toLowerCase().replace(/’/g,"'").replace(/[^a-z0-9' ]+/g," ").replace(/'(?=\s|$)/g,"").replace(/ +/g," ").trim();
const read=p=>fetch(p).then(r=>r.ok?r.json():null).catch(()=>null);
const ready=Promise.all([
  read("audio/voice/manifest.json"),
  read("assets/voice/mama-v24.json?v=36"),
  read("assets/mama-v26.json"),
  read("assets/narration-map-v27.json?v=36"),
  read("missing_narration_lines.json?v=36"),
  ISLAND_STITCH_FALLBACK?read("assets/island-lines-v32.json?v=36"):null
]).then(([a,m,n,c,miss,isl])=>{
  legacy=a;mama24=m?.phrases||{};mama26=n?.phrases||{};clipMap=c?.clips||{};
  islandLines=new Set(isl?.lines||[]);islandSentences=new Set([...(isl?.lines||[]),...(isl?.sentences||[])]);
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
let gapTimer=null;
function haltPlayback(){
  if(active){try{active.stop();active.disconnect()}catch(_){}active=null;}
  if(htmlAudio){try{htmlAudio.pause();htmlAudio.removeAttribute("src");htmlAudio.load();}catch(_){}}
  if(gapTimer){clearTimeout(gapTimer);gapTimer=null;}
  if(resolveActive){resolveActive();resolveActive=null;}
}
function stop(){epoch++;pausedByHide=false;currentText="";haltPlayback();}
const nums={"0":"zero","1":"one","2":"two","3":"three","4":"four","5":"five","6":"six","7":"seven","8":"eight","9":"nine","10":"ten","11":"eleven","12":"twelve","13":"thirteen","14":"fourteen","15":"fifteen","16":"sixteen","17":"seventeen","18":"eighteen","19":"nineteen","20":"twenty","25":"twenty five","30":"thirty","48":"forty eight","52":"fifty two","60":"sixty","66":"sixty six","80":"eighty","99":"ninety nine"};
function walk(text,lookup){let key=normalize(text);if(!key)return [];const words=key.split(" "),memo=new Map();function visit(i){if(i===words.length)return [];if(memo.has(i))return memo.get(i);for(let n=Math.min(80,words.length-i);n>=1;n--){const k=words.slice(i,i+n).join(" "),p=lookup(k);if(!p)continue;let rest=visit(i+n);if(rest!==null){let result=[p,...rest];memo.set(i,result);return result;}}memo.set(i,null);return null;}return visit(0);}
const getMama=k=>mama26?.[k]||mama24?.[k]||mama26?.[nums[k]]||mama24?.[nums[k]];
const numKey=k=>k.split(" ").map(w=>nums[w]||w).join(" ");
/* One exact clip for the whole text, checked before anything is combined. */
function exactClip(text){
  const key=normalize(text);if(!key)return null;
  const kn=numKey(key);
  for(const k of key===kn?[key]:[key,kn]){
    if(clipMap?.[k])return clipMap[k];
    if(mama24?.[k])return mama24[k];
    if(mama26?.[k])return mama26[k];
    if(legacy?.s?.[k])return "audio/voice/"+legacy.s[k][0];
  }
  return null;
}
function wordClip(text){
  const key=normalize(text);
  const m=getMama(key);if(m)return m;
  const kn=numKey(key);
  const v=legacy?.w?.[key]||legacy?.s?.[key]||legacy?.w?.[kn]||legacy?.s?.[kn];
  return v?"audio/voice/"+v[0]:null;
}
/* Split on sentence enders, keeping abbreviations such as "T. rex" whole. */
function sentences(text){
  const prot=String(text||"").replace(/\bT\.\s*rex\b/gi,m=>m.replace(".","\u0001"));
  return (prot.match(/[^.!?]+[.!?]*["')\]]*\s*|[.!?]+/g)||[prot]).map(s=>s.replace(/\u0001/g,".").trim()).filter(s=>normalize(s));
}
/* Temporary fallback while some Island Explorer sentences are still unrecorded. */
function islandStitchAllowed(){
  if(!ISLAND_STITCH_FALLBACK)return false;
  if(islandLines.has(normalize(currentPlanText)))return true;
  /* Island Explorer speaks quizzes as one combined line (name + fact + question + choices).
     A combined line counts as Island Explorer narration when every sentence in it is an
     Island Explorer sentence, so it may still stitch until every island sentence is recorded. */
  const parts=sentences(currentPlanText);
  return parts.length>0&&parts.every(s=>islandSentences.has(normalize(s)));
}
let currentPlanText="";
function stitch(text){
  let key=normalize(text),p=walk(key,getMama);
  if(p?.length)return {items:p,mama:true,stitched:p.length>1};
  key=numKey(key);
  p=walk(key,getMama);
  if(p?.length)return {items:p,mama:true,stitched:p.length>1};
  p=legacy&&walk(text,k=>{let v=legacy.s?.[k]||legacy.w?.[k];return v?"audio/voice/"+v[0]:null;});
  if(p?.length)return {items:p,mama:true,legacy:true,stitched:p.length>1};
  p=legacy&&walk(key,k=>{let v=legacy.s?.[k]||legacy.w?.[k];return v?"audio/voice/"+v[0]:null;});
  return p?.length?{items:p,mama:true,legacy:true,stitched:p.length>1}:null;
}
function plan(text){
  currentPlanText=text;
  const key=normalize(text);
  if(!key)return null;
  const words=key.split(" ");
  const whole=exactClip(text);
  if(whole)return {items:[whole],mama:true,clip:true,mode:"exact"};
  if(words.length===1){
    const w=wordClip(text);
    if(w)return {items:[w],mama:true,mode:"word"};
    const guess=missingMap?.[key];
    if(guess&&clipMap?.[key])return {items:[clipMap[key]],mama:true,clip:true,mode:"exact"};
    return null;
  }
  const parts=sentences(text);
  const items=[],spoken=[];let ok=true,expanded=false;
  for(const s of parts){
    const k=normalize(s);
    const c=exactClip(s)||(k.split(" ").length===1?wordClip(s):null);
    if(c){items.push(c);spoken.push(s);continue;}
    /* Quiz answers are shuffled. If this numbered choice has no combined recording,
       play the recorded "Choice N" phrase and then the recorded full answer. */
    const choice=s.match(/^Choice\s+([1-3]):\s*(.+)$/i);
    const label=choice&&exactClip("Choice "+choice[1]);
    if(label){
      const answers=sentences(choice[2]);
      const clips=answers.map(a=>exactClip(a)||(normalize(a).split(" ").length===1?wordClip(a):null));
      if(answers.length&&clips.every(Boolean)){
        items.push(label);spoken.push("Choice "+choice[1]);
        clips.forEach((clip,i)=>{items.push(clip);spoken.push(answers[i]);});
        expanded=true;continue;
      }
    }
    ok=false;break;
  }
  if((parts.length>1||expanded)&&ok&&items.length)return {items,spoken,mama:true,mode:"sentences",gap:SENTENCE_GAP};
  if(islandStitchAllowed()){
    const s=stitch(text);
    if(s)return s;
  }
  return null;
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
    if(cache.size>400)cache.delete(cache.keys().next().value);
    p.catch(()=>cache.delete(path));
  }
  return p;
}
const trims=new WeakMap();
/* Leading/trailing silence of a decoded clip, so chained sentences keep a steady pause. */
function silenceEdges(buf,start,end){
  let t=trims.get(buf);
  if(!t){
    const d=buf.getChannelData(0),sr=buf.sampleRate;
    let peak=0;for(let i=0;i<d.length;i+=4){const a=Math.abs(d[i]);if(a>peak)peak=a;}
    const th=Math.max(0.006,peak*0.03);
    let s=0;while(s<d.length&&Math.abs(d[s])<th)s++;
    let e=d.length-1;while(e>s&&Math.abs(d[e])<th)e--;
    t={lead:s/sr,tail:(d.length-1-e)/sr};trims.set(buf,t);
  }
  return t;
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
function pause(seconds,token){
  return new Promise(resolve=>{
    resolveActive=resolve;
    gapTimer=setTimeout(()=>{gapTimer=null;if(resolveActive===resolve)resolveActive=null;resolve();},Math.max(0,seconds*1000));
  });
}
async function outputReady(){
  unlock();
  if(!ctx)return false;
  try{if(ctx.state!=="running")await ctx.resume();}catch(_){}
  return ctx.state==="running";
}
/* Plays one clip. With trim, skips leading/trailing silence and returns how much trailing silence was skipped. */
async function playItem(part,token,trim=false){
  if(token!==epoch)return {ok:false,tail:0};
  const path=Array.isArray(part)?part[0]:part;
  await fetchBytes(path);
  if(token!==epoch)return {ok:false,tail:0};
  if(!await outputReady())return {ok:token===epoch,tail:0};
  try{
    const b=await buffer(path);if(token!==epoch)return {ok:false,tail:0};
    let start=Array.isArray(part)?part[1]:0,duration=Array.isArray(part)?part[2]:null;
    let tail=0;
    if(trim&&b){
      const end=duration==null?b.duration:Math.min(b.duration,start+duration);
      const e=silenceEdges(b);
      const lead=Math.max(0,e.lead-start-0.02);
      tail=Math.max(0,e.tail-(b.duration-end)-0.04);
      start=start+lead;
      duration=Math.max(0.05,end-tail-start);
    }
    await playBuffer(b,start,duration);return {ok:token===epoch,tail};
  }catch(_){}
  if(Array.isArray(part))return {ok:token===epoch,tail:0};
  await playHtml(path);return {ok:token===epoch,tail:0};
}
async function say(text,{force=false,onMissing=()=>{},onStart=()=>{}}={}){
  stop();
  if(!force&&window.EzraVoice?.enabled===false)return false;
  unlock();
  const token=epoch;currentText=String(text||"");
  await ready;if(token!==epoch)return false;
  let p=plan(text);
  if(!p){
    const key=normalize(text);
    if(key&&key.split(" ").length>1)console.warn("EzraWorld narration: no full-sentence Mama clip for:",String(text));
    onMissing();return false;
  }
  try{
    const paths=[...new Set(p.items.map(x=>Array.isArray(x)?x[0]:x))];
    await Promise.allSettled(paths.map(fetchBytes));
    if(ctx){
      await Promise.allSettled(paths.map(buffer));
      const next=paths[0];if(next)buffer(next).catch(()=>{});
    }
    if(token!==epoch)return false;
    onStart();
    const chain=p.mode==="sentences"&&p.items.length>1;
    for(let i=0;i<p.items.length;i++){
      if(token!==epoch)return false;
      const r=await playItem(p.items[i],token,chain);
      if(!r.ok)return false;
      if(chain&&i<p.items.length-1){
        await pause(SENTENCE_GAP,token);
      }
    }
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
