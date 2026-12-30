/* Calm Cove aquarium preview. Real species, photo-based articulated 2.5D animation.
   No timers, reward changes, account data or network services. */
(()=>{"use strict";
const $=id=>document.getElementById(id),canvas=$("play"),ctx=canvas.getContext("2d"),tank=$("tank"),TAU=Math.PI*2;
const species=[
{id:"clownfish",name:"Clownfish",scientific:"Amphiprion ocellaris",fact:"A clownfish can shelter among a sea anemone’s tentacles, where many other fish would be stung.",cell:0,length:.175,period:31,zone:[.26,.58,.16,.072],phase:.8,tail:3.1},
{id:"blue-tang",name:"Blue tang",scientific:"Paracanthurus hepatus",fact:"A blue tang has a sharp spine near its tail that helps protect it.",cell:1,length:.245,period:37,zone:[.50,.32,.31,.105],phase:2.7,tail:2.1},
{id:"yellow-tang",name:"Yellow tang",scientific:"Zebrasoma flavescens",fact:"Yellow tangs eat algae, helping keep it from covering the coral reef.",cell:2,length:.215,period:42,zone:[.54,.52,.29,.115],phase:4.4,tail:2.4},
{id:"royal-gramma",name:"Royal gramma",scientific:"Gramma loreto",fact:"Royal grammas often shelter in caves or under rocky ledges.",cell:3,length:.15,period:29,zone:[.73,.72,.16,.055],phase:5.6,tail:2.6}
];
let active=true,W=0,H=0,dpr=1,paused=matchMedia("(prefers-reduced-motion: reduce)").matches,finished=false,frameId=0,last=0,t=0,voice=false,selected=null,ready=false,atlas=null,portraitImages=[],bearAudio=null;
const fish=species.map((d,index)=>({d,index,phase:d.phase,x:0,y:0,w:0,h:0,dir:1,turn:1,angle:0}));
const folder="assets/calm-aquarium-",saveKey="ezraCalmCove.aquarium.v1";
function loadImage(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;});}
function trimCell(image,index){
 const cw=Math.floor(image.naturalWidth/2),ch=Math.floor(image.naturalHeight/2),sx=index%2*cw,sy=Math.floor(index/2)*ch;
 const c=document.createElement("canvas");c.width=cw;c.height=ch;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(image,sx,sy,cw,ch,0,0,cw,ch);const data=g.getImageData(0,0,cw,ch).data;
 let x0=cw,y0=ch,x1=0,y1=0;for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){if(data[(y*cw+x)*4+3]>30){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}
 if(x1<=x0||y1<=y0)throw Error("Missing fish image "+index);const pad=3;x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(cw-1,x1+pad);y1=Math.min(ch-1,y1+pad);
 const out=document.createElement("canvas");out.width=x1-x0+1;out.height=y1-y0+1;out.getContext("2d").drawImage(c,x0,y0,out.width,out.height,0,0,out.width,out.height);return out;
}
function drawPortrait(can,d,index){if(!portraitImages[index])return;const b=can.getBoundingClientRect(),r=Math.min(devicePixelRatio||1,2);can.width=Math.max(1,Math.round(b.width*r));can.height=Math.max(1,Math.round(b.height*r));const im=portraitImages[index],g=can.getContext("2d"),s=Math.min(can.width*.92/im.width,can.height*.88/im.height);g.clearRect(0,0,can.width,can.height);g.drawImage(im,(can.width-im.width*s)/2,(can.height-im.height*s)/2,im.width*s,im.height*s);}
function refreshPortraits(){document.querySelectorAll("#fishList canvas").forEach((c,i)=>drawPortrait(c,species[i],i));if(selected!==null)drawPortrait($("portrait"),species[selected],selected);}
function resize(){const r=tank.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);refreshPortraits();draw();}
function fishPose(f){const d=f.d,[cx,cy,ax,ay]=d.zone,q=f.phase+t*TAU/d.period,travel=Math.cos(q),vertical=Math.sin(q*.83+.7);const mobile=W/H<1.05;let amp=ax*(mobile?.88:1);
 f.x=(cx+amp*Math.sin(q))*W;f.y=(cy+ay*vertical)*H;
 const scale=(.86+.14*Math.sin(q+.6));f.w=Math.min(W*(d.length*(mobile?1.13:1)),H*.39)*scale;
 const im=portraitImages[f.index];f.h=f.w*(im.height/im.width);f.dir=travel<0?-1:1;f.turn=.28+.72*Math.min(1,Math.abs(travel)*4);f.angle=Math.max(-.11,Math.min(.11,(ay*Math.cos(q*.83+.7))*.85))*f.dir;
}
// Independent lateral body undulation: the head stays almost still, tail sweeps
// most strongly. Slower, narrower turns suggest rotation out of the image plane.
function paintFish(f){const im=portraitImages[f.index],w=f.w,h=f.h,parts=32;ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.angle);ctx.scale(f.dir*f.turn,1);const speed=.65+.35*f.turn,phase=t*f.d.tail*TAU+f.phase;
 for(let j=0;j<parts;j++){const u=j/parts,u1=(j+1)/parts,sw=im.width/parts,tail=(1-u)**2.7;
 const wave=Math.sin(phase-u*5)*tail*.045*w*speed,dy=Math.sin(phase-u*4.8)*tail*.038*h;
 const waveNext=Math.sin(phase-u1*5)*(1-u1)**2.7*.045*w*speed;
 const x=-w/2+u*w+wave,dx=w/parts+waveNext-wave;ctx.drawImage(im,j*sw,0,sw+.35,im.height,x,-h/2+dy,Math.max(w/parts*.35,dx+.65),h);}
 ctx.restore();}
function draw(){ctx.clearRect(0,0,W,H);if(!ready||finished)return;for(const f of fish)fishPose(f);for(const f of [...fish].sort((a,b)=>a.y-b.y))paintFish(f);}
function loop(now){frameId=0;if(!active||paused||finished||document.hidden)return;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;t+=dt;draw();frameId=requestAnimationFrame(loop);}
function stopLoop(){if(frameId)cancelAnimationFrame(frameId);frameId=0;last=0;}
function schedule(){stopLoop();if(active&&!paused&&!finished&&!document.hidden)frameId=requestAnimationFrame(loop);}
function setPaused(on){paused=!!on;stopLoop();last=0;$("pause").textContent=paused?"Resume motion":"Pause motion";$("pause").setAttribute("aria-pressed",String(paused));$("still").hidden=!paused;if(!paused)schedule();else draw();}
function stopVoice(){if(window.speechSynthesis)window.speechSynthesis.cancel();if(bearAudio){bearAudio.pause();bearAudio=null;}}
function say(text){if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){$("feedback").textContent="Narration is unavailable on this device. The fact is still on screen.";return;}stopVoice();const u=new SpeechSynthesisUtterance(text);u.lang="en-US";u.rate=.88;u.pitch=1;u.volume=.67;const voices=speechSynthesis.getVoices();const v=voices.find(v=>/^en-US/i.test(v.lang)&&/Samantha|Ava|Jenny|Aria|Natural|Enhanced/i.test(v.name))||voices.find(v=>/^en-US/i.test(v.lang)&&v.localService)||voices.find(v=>/^en-US/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u);}
function noteObservation(id){try{const old=JSON.parse(localStorage.getItem(saveKey)||"{}")||{};const seen=Array.isArray(old.observed)?old.observed:[];localStorage.setItem(saveKey,JSON.stringify({...old,observed:[...new Set([...seen,id])],last:id}));}catch(_){}}
function select(index,read=true){const d=species[index];if(!d)return;selected=index;$("factName").textContent=d.name;$("scientific").textContent=d.scientific;$("scientific").hidden=false;$("factText").textContent=d.fact;$("factArt").hidden=false;$("hear").hidden=false;$("hear").disabled=false;document.querySelectorAll("[data-fish]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.fish===index)));drawPortrait($("portrait"),d,index);noteObservation(d.id);if(read&&voice)say(d.name+". "+d.fact);}
function pick(e){if(!ready||finished)return;const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const hit=fish.map(f=>({f,dist:Math.hypot((x-f.x)/Math.max(24,f.w*f.turn*.55),(y-f.y)/Math.max(22,f.h*.58))})).filter(a=>a.dist<=1.15).sort((a,b)=>a.dist-b.dist)[0];if(hit)select(hit.f.index);}
function buildList(){const list=$("fishList");species.forEach((d,i)=>{const b=document.createElement("button"),c=document.createElement("canvas"),span=document.createElement("span");b.dataset.fish=i;b.type="button";b.setAttribute("aria-pressed","false");b.setAttribute("aria-label","Learn about "+d.name);c.setAttribute("aria-hidden","true");span.textContent=d.name;b.append(c,span);b.onclick=()=>select(i);list.append(b);});}
$("pause").onclick=()=>setPaused(!paused);
$("voice").onclick=()=>{voice=!voice;$("voice").textContent=voice?"Voice on":"Voice off";$("voice").setAttribute("aria-pressed",String(voice));if(!voice)stopVoice();};
$("hear").onclick=()=>{if(selected!==null)say(species[selected].name+". "+species[selected].fact);};
$("comfortBear").onclick=()=>{$("bearNotice").hidden=false;if(voice)say("Mommy Bear is here with you. You can take a break.");};
$("done").onclick=()=>{finished=true;setPaused(true);stopVoice();location.href="index.html";};
canvas.addEventListener("click",pick);document.addEventListener("visibilitychange",()=>{if(document.hidden){stopLoop();stopVoice();}else schedule()});window.addEventListener("pagehide",()=>{stopLoop();stopVoice()});window.addEventListener("pageshow",()=>{if(!finished)schedule()});
buildList();new ResizeObserver(resize).observe(tank);setPaused(paused);try{const saved=JSON.parse(localStorage.getItem(saveKey)||"{}");const index=species.findIndex(d=>d.id===saved.last);if(index>=0)select(index,false);}catch(_){}
Promise.all([loadImage(folder+"reef.png"),loadImage(folder+"fish.png")]).then(([,im])=>{atlas=im;portraitImages=species.map((_,i)=>trimCell(atlas,i));ready=true;resize();schedule();}).catch(()=>{$("loadProblem").hidden=false;});
window.EzraCalmAquarium={species,select,setActive(on){active=!!on;if(!active){stopLoop();stopVoice();}else{resize();schedule();}},get ready(){return ready},get paused(){return paused},get time(){return t},get fish(){return fish.map(({d,x,y,w,h,dir,turn})=>({id:d.id,x,y,w,h,dir,turn}))}};
})();
