/* Calm Cove: independent activities, no score, no forced sequence, no automatic sound. */
(()=>{"use strict";
const $=id=>document.getElementById(id),assets="assets/calm-nature-",reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
let current="menu",speech=null,speechGen=0,mixCtx=null,stems={},rainReady=false,whaleFrame=0,whaleTime=0,whaleLast=0,whaleRunning=false,sortSelected=null,sortImages=[],sortPlaced={},whaleIdle=0;
const spoken={
 menu:"Calm Corner. Choose an activity. There is no timer.",
 aquarium:"Aquarium. Watch the fish. Tap one to learn about it.",
 slime:"Slime. Stretch with your finger.",
 glitter:"Glitter. Sparkle. Use your finger.",
 pond:"Ripple Pond. Touch the pond.",
 breath:"Watch a whale breathe. Let's take a calm breath together.",
 rain:"Rainy forest",
 sort:"Nature sorting",
 body:"Body check"
};
function stopSpeech(){window.EzraRecorded?.stop();}
function read(txt){if(!txt)return;stopSpeech();window.EzraRecorded?.say(txt,{force:true,onMissing:()=>{}});}
function stopRain(){for(const [k,node] of Object.entries(stems)){try{node.gain.gain.cancelScheduledValues(mixCtx.currentTime);node.gain.gain.setTargetAtTime(0,mixCtx.currentTime,.12);node.src.stop(mixCtx.currentTime+.5)}catch(_){}delete stems[k];}for(const el of document.querySelectorAll("[data-mix]")){el.value=0;$(el.dataset.mix+"Value").textContent="Off";}}
async function mix(name,value){const out=$(name+"Value");out.textContent=value?value+"%":"Off";if(!value&&!stems[name])return;const C=window.AudioContext||window.webkitAudioContext;if(!C){$("rainStatus").textContent="Audio is unavailable on this browser.";return;}try{
 mixCtx??=new C();await mixCtx.resume();if(current!=="rain")return;
 if(stems[name]){stems[name].gain.gain.setTargetAtTime(value/100*.28,mixCtx.currentTime,.15);return;}
 const r=await fetch(assets+name+".mp3");if(!r.ok)throw Error("Missing sound");const buf=await mixCtx.decodeAudioData(await r.arrayBuffer());if(current!=="rain"||stems[name])return;
 const slider=document.querySelector('[data-mix="'+name+'"]');const level=+slider.value;if(!level)return;const src=mixCtx.createBufferSource(),gain=mixCtx.createGain();src.buffer=buf;src.loop=true;gain.gain.value=0;src.connect(gain);gain.connect(mixCtx.destination);src.start();gain.gain.setTargetAtTime(level/100*.28,mixCtx.currentTime,.2);stems[name]={src,gain};$("rainStatus").textContent="";
 }catch(e){$("rainStatus").textContent="This sound could not play. The forest is still available to watch.";}}
function stopWhale(){whaleRunning=false;if(whaleFrame)cancelAnimationFrame(whaleFrame);whaleFrame=0;whaleLast=0;if($("whaleStart"))$("whaleStart").textContent="Watch whale surface";}
function whalePose(){const q=window.EzraCalmWhale?.cycle(whaleTime).q??((Math.cos(whaleTime/15*Math.PI*2)+1)/2);window.EzraCalmWhale?.draw(whaleTime);if($("breathPrompt"))$("breathPrompt").textContent=window.EzraCalmWhale?.posePrompt(q)||(q<.27?"The whale is near the surface. Take a comfortable breath.":q<.7?"Breathe out gently.":"Breathe normally while the whale swims.");}
function whaleTick(now){if(!whaleRunning||current!=="breath"||document.hidden)return;let dt=whaleLast?Math.min(.05,(now-whaleLast)/1000):0;whaleLast=now;whaleTime+=dt;whalePose();whaleFrame=requestAnimationFrame(whaleTick);}
function startWhale(){if(whaleRunning){stopWhale();whalePose();if(current==="breath")startIdleWhale();return;}stopIdleWhale();whaleRunning=true;whaleLast=0;$("whaleStart").textContent="Pause whale";whaleFrame=requestAnimationFrame(whaleTick);}
function idleWhale(now){if(current!=="breath"||whaleRunning||document.hidden)return;whaleTime=now/1000;whalePose();whaleIdle=requestAnimationFrame(idleWhale);}
function startIdleWhale(){if(whaleIdle)cancelAnimationFrame(whaleIdle);whaleIdle=requestAnimationFrame(idleWhale);}
function stopIdleWhale(){if(whaleIdle)cancelAnimationFrame(whaleIdle);whaleIdle=0;}
const names=["River pebble","Sandstone","Quartz pebble","Scallop shell","Whelk shell","Clam shell","Oak leaf","Maple leaf","Willow leaf"],groups=["Rocks","Shells","Leaves"];const sortKey="ezraCalmCove.sort.v1";
function loadSorting(){try{sortPlaced=JSON.parse(localStorage.getItem(sortKey)||"{}")||{}}catch(_){sortPlaced={}};const img=new Image();img.onload=()=>{const cw=Math.floor(img.width/3),ch=Math.floor(img.height/3);sortImages=names.map((_,i)=>{const c=document.createElement("canvas");c.width=cw;c.height=ch;c.getContext("2d").drawImage(img,i%3*cw,Math.floor(i/3)*ch,cw,ch,0,0,cw,ch);return c.toDataURL("image/png");});renderSort();};img.src=assets+"sorting.png";}
function renderSort(){const host=$("sortTray"),bins=$("sortBins");host.replaceChildren();bins.replaceChildren();for(let i=0;i<names.length;i++){const b=document.createElement("button"),im=document.createElement("img"),label=document.createElement("span");b.className="sort-object";b.type="button";b.dataset.sort=i;b.disabled=Object.hasOwn(sortPlaced,i);b.setAttribute("aria-pressed",String(sortSelected===i));if(sortImages[i])im.src=sortImages[i];im.alt="";label.textContent=names[i];b.append(im,label);b.onclick=()=>{sortSelected=i;$("sortStatus").textContent="Where does the "+names[i].toLowerCase()+" belong?";renderSort();};host.append(b);}
 for(let j=0;j<3;j++){const b=document.createElement("button"),label=document.createElement("span"),thumbs=document.createElement("span");b.className="sort-group";b.dataset.bin=j;label.textContent=groups[j];thumbs.className="bin-thumbs";for(const [i,g] of Object.entries(sortPlaced))if(g===j&&sortImages[i]){const im=document.createElement("img");im.src=sortImages[i];im.alt=names[i];thumbs.append(im);}b.append(label,thumbs);b.onclick=()=>{if(sortSelected===null){$("sortStatus").textContent="Choose an object first.";return;}const i=sortSelected,correct=Math.floor(i/3);if(correct!==j){$("sortStatus").textContent="The "+names[i].toLowerCase()+" belongs with "+groups[correct].toLowerCase()+".";return;}sortPlaced[i]=j;sortSelected=null;try{localStorage.setItem(sortKey,JSON.stringify(sortPlaced))}catch(_){}$("sortStatus").textContent=names[i]+" is in "+groups[j].toLowerCase()+". Choose another object if you want.";renderSort();};bins.append(b);}}
const bodyChoices={quiet:["Quiet","Find a quiet place. You can ask a grown-up to turn down sounds."],movement:["Movement","You can stretch, walk, or move in a safe open space."],squeeze:["A big squeeze","If you want a hug or a firm squeeze, ask a trusted grown-up. You can say stop at any time."],grown:["A grown-up","Go to a trusted grown-up and say or point to what you need."]};
function paintIcon(canvas,kind){
 const g=canvas.getContext("2d"),s=canvas.width;g.clearRect(0,0,s,s);
 if(kind==="aquarium"){g.fillStyle="#2a6d78";g.fillRect(0,0,s,s);g.fillStyle="#7ec8c0";g.beginPath();g.ellipse(s*.5,s*.58,s*.28,s*.16,0,0,Math.PI*2);g.fill();g.fillStyle="#f2c14e";g.beginPath();g.ellipse(s*.46,s*.5,s*.16,s*.08,0,0,Math.PI*2);g.fill();g.fillStyle="#1b3d44";g.beginPath();g.moveTo(s*.62,s*.5);g.lineTo(s*.74,s*.42);g.lineTo(s*.74,s*.58);g.fill();}
 else if(kind==="slime"){const grd=g.createRadialGradient(s*.38,s*.32,4,s*.5,s*.55,s*.38);grd.addColorStop(0,"#d9ffe8");grd.addColorStop(.45,"#4ecf8a");grd.addColorStop(1,"#1b6a4c");g.fillStyle=grd;g.beginPath();g.ellipse(s*.5,s*.54,s*.34,s*.28,0,0,Math.PI*2);g.fill();g.fillStyle="#ffffffaa";g.beginPath();g.ellipse(s*.38,s*.4,s*.1,s*.06,-.4,0,Math.PI*2);g.fill();}
 else if(kind==="glitter"){g.fillStyle="#1a1424";g.fillRect(0,0,s,s);for(let i=0;i<70;i++){const x=8+(i*37)%(s-16),y=8+(i*53)%(s-16),r=1.4+(i%4)*0.7;g.fillStyle=i%3?"#ffe7a3":"#f4f7ff";g.save();g.translate(x,y);g.rotate(i*0.4);g.beginPath();g.moveTo(0,-r*1.6);g.lineTo(r*0.5,0);g.lineTo(0,r*1.6);g.lineTo(-r*0.5,0);g.closePath();g.fill();g.restore();}}
 else if(kind==="pond"){g.fillStyle="#1d5c62";g.fillRect(0,0,s,s);g.strokeStyle="#d7f4ea";g.lineWidth=2;for(let i=1;i<=3;i++){g.globalAlpha=1-i*.22;g.beginPath();g.ellipse(s*.5,s*.52,s*.12*i,s*.08*i,0,0,Math.PI*2);g.stroke();}g.globalAlpha=1;}
 else if(kind==="rain"){g.fillStyle="#2d4a3a";g.fillRect(0,0,s,s);g.strokeStyle="#cfe8ff";for(let i=0;i<8;i++){g.beginPath();g.moveTo(8+i*8,10);g.lineTo(4+i*8,s-10);g.stroke();}}
 else if(kind==="breath"){g.fillStyle="#0a3a55";g.fillRect(0,0,s,s);const whale=paintIcon.whale;if(whale){g.drawImage(whale,s*.04,s*.28,s*.92,s*.42);}else{g.fillStyle="#d5e6ef";g.beginPath();g.ellipse(s*.5,s*.55,s*.32,s*.14,0,0,Math.PI*2);g.fill();}}
 else if(kind==="sort"){g.fillStyle="#3a4a38";g.fillRect(0,0,s,s);g.fillStyle="#c2b39a";g.beginPath();g.arc(s*.32,s*.55,s*.12,0,Math.PI*2);g.fill();g.fillStyle="#e8d7b0";g.beginPath();g.ellipse(s*.62,s*.5,s*.14,s*.1,.4,0,Math.PI*2);g.fill();}
 else {g.fillStyle="#3d4a40";g.fillRect(0,0,s,s);g.fillStyle="#f0d7a8";g.beginPath();g.arc(s*.5,s*.38,s*.12,0,Math.PI*2);g.fill();g.fillRect(s*.38,s*.52,s*.24,s*.22);}
}
function showMenu(){
 stopRain();stopWhale();stopIdleWhale();stopSpeech();window.EzraCalmAquarium?.setActive(false);window.EzraCalmSensory?.stop();
 current="menu";document.body.classList.remove("sensory-open");$("sensoryStage").hidden=true;$("coveMenu").hidden=false;
 for(const p of document.querySelectorAll("[data-activity-panel]"))p.hidden=true;
 document.querySelectorAll("[data-activity]").forEach(b=>b.setAttribute("aria-pressed","false"));
}
function selectActivity(name){
 if(name==="menu"){showMenu();return;}
 if(name===current&&name!=="slime"&&name!=="glitter"&&name!=="pond")return;
 stopRain();stopWhale();stopIdleWhale();stopSpeech();window.EzraCalmAquarium?.setActive(false);window.EzraCalmSensory?.stop();
 current=name;document.querySelectorAll("[data-activity]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.activity===name)));
 const sensory=name==="slime"||name==="glitter"||name==="pond";
 $("coveMenu").hidden=true;
 for(const p of document.querySelectorAll("[data-activity-panel]"))p.hidden=p.dataset.activityPanel!==name;
 $("sensoryStage").hidden=!sensory;document.body.classList.toggle("sensory-open",sensory);
 $("sensoryColors").hidden=name!=="slime";
 if(sensory){window.EzraCalmSensory.start(name,$("sensoryStage"));}
 if(name==="aquarium")window.EzraCalmAquarium?.setActive(true);
 if(name==="sort")renderSort();
 if(name==="breath"){window.EzraCalmWhale?.resize();whalePose();startIdleWhale();}
 if(spoken[name])read(spoken[name]);
}
function buildMenu(){
 document.querySelectorAll(".cove-tile canvas").forEach(c=>{c.width=144;c.height=144;paintIcon(c,c.dataset.icon);});
 const whale=new Image();whale.onload=()=>{paintIcon.whale=whale;const c=document.querySelector('.cove-tile canvas[data-icon="breath"]');if(c)paintIcon(c,"breath");};whale.src="assets/calm-nature-whale.png";
}
document.querySelectorAll("[data-activity]").forEach(b=>b.onclick=()=>selectActivity(b.dataset.activity));
document.querySelectorAll("[data-mix]").forEach(s=>s.addEventListener("input",()=>mix(s.dataset.mix,+s.value)));
$("rainStop").onclick=stopRain;$("whaleStart").onclick=startWhale;$("sortReset").onclick=()=>{sortSelected=null;sortPlaced={};try{localStorage.removeItem(sortKey)}catch(_){}$("sortStatus").textContent="Choose an object to sort.";renderSort();};
for(const b of document.querySelectorAll("[data-body]"))b.onclick=()=>{const c=bodyChoices[b.dataset.body];document.querySelectorAll("[data-body]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));$("bodyResult").textContent=c[1];};
document.querySelectorAll("[data-read]").forEach(b=>b.onclick=()=>read($(b.dataset.read).textContent));
document.querySelectorAll(".stop-activity").forEach(b=>b.onclick=()=>{stopRain();stopWhale();stopIdleWhale();stopSpeech();location.href="index.html";});
$("sensoryBack").onclick=()=>showMenu();
$("menuBack").onclick=()=>showMenu();
document.querySelectorAll("[data-hue]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-hue]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));window.EzraCalmSensory?.setHue(+b.dataset.hue);});
document.addEventListener("visibilitychange",()=>{if(document.hidden){stopRain();stopWhale();stopIdleWhale();stopSpeech();}});
window.addEventListener("pagehide",()=>{stopRain();stopWhale();stopIdleWhale();stopSpeech();window.EzraCalmSensory?.stop();});
window.addEventListener("resize",()=>{if(current==="breath"){window.EzraCalmWhale?.resize();whalePose();}});
loadSorting();buildMenu();
window.EzraCalmWhale?.attach($("whaleSwim"));
window.EzraCalmAquarium?.setActive(false);
showMenu();
read(spoken.menu);
window.EzraCalmActivities={selectActivity,showMenu,get current(){return current},get sorted(){return {...sortPlaced}},get playingSounds(){return Object.keys(stems)},get whaleRunning(){return whaleRunning},get whaleTime(){return whaleTime}};
})();
