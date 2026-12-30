/* EzraWorld wildlife sanctuary. Original local 3D habitats, no network services. */
(()=>{
"use strict";
const $=id=>document.getElementById(id),KEY="ezraDinoEggs.v1",OLD="ezraPetDino.v1",N="ezraNature.v1",T=window.THREE,R=window.EzraAnimalRewards;
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||"null")||f}catch(_){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v)),num=v=>Math.max(0,Number(v)||0),zones=window.EzraWorldData?.zones||[];
const {all,mammals,birds,fish,aquatic}=window.EzraAnimalCatalog,A=window.EzraAccessories;
const lookup=id=>all.find(d=>d.id===id)||all[6];
let s=read(KEY,{v:1,eggs:0,found:0,hatched:0,snacks:5,stars:0,active:"chomper",order:[],have:{}});
s.have=s.have&&typeof s.have==="object"?s.have:{};s.order=Array.isArray(s.order)?s.order:[];s.names=s.names||{};s.wardrobe=s.wardrobe||{};
s.eggs=num(s.eggs);s.hatched=num(s.hatched);s.snacks=num(s.snacks);s.passSpent=num(s.passSpent);s.passPurchased=num(s.passPurchased);s.starter=!!s.starter;
function addPet(id){if(!s.have[id])s.have[id]={h:70,p:70,j:90,at:Date.now()};if(!s.order.includes(id))s.order.push(id);}

const old=read(OLD,null);if(old?.hatched&&all.some(x=>x.id===old.species)){addPet(old.species);if(old.name)s.names[old.species]=old.name;s.starter=true;}
s.order=[...new Set([...s.order,...Object.keys(s.have)].filter(k=>all.some(d=>d.id===k)))];R.claims(nature(),s);
if(location.hash==="#chomper")s.active="chomper";
let view="pet",sel=null,step=0,filter="All",sceneView=null,renderToken=0,talking=null;
let lastSaved=read(KEY,{});function save(){const latest=read(KEY,{});s=window.EzraSaveMerge.merge(lastSaved,s,latest);write(KEY,s);lastSaved=JSON.parse(JSON.stringify(s));}save();
function nature(){return read(N,{coins:0,done:{},practice:{},owned:[],equipped:{}});}
function earned(n=nature()){return Math.floor(((Number(n.archivedAnswers)||0)+Object.values(n.done||{}).filter(Boolean).length+Object.values(n.practice||{}).reduce((sum,v)=>sum+Math.floor(num(v)),0))/3);}
function passes(){return Math.max(0,earned()+s.passPurchased-s.passSpent);}
function sourceFor(d){return R.earned(nature(),d.id)?"discovery":null;}
function owned(id){return R.owned(nature(),s,id);}
function earnedCount(){return all.filter(d=>sourceFor(d)).length;}
function displayName(id){return s.names[id]||lookup(id).name;}
function thumb(d){if(d.id==="chomper")return "background-image:url('art/chomper-512.webp');background-size:contain;background-position:center;";return "background-image:url('assets/"+d.atlas+"');background-size:"+d.cols*100+"% "+d.rows*100+"%;background-position:"+(d.index%d.cols)*100/(d.cols-1)+"% "+Math.floor(d.index/d.cols)*100/(d.rows-1)+"%;";}
let lastVoice="welcome";
function talk(key,force=false){lastVoice=key;window.EzraHatcheryVoice?.play(key,force);}
function bindRewardTap(el,fn){if(!el)return;let skipClick=false;el.addEventListener("pointerup",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;skipClick=true;fn(e);});el.addEventListener("click",e=>{if(skipClick){skipClick=false;e.preventDefault();return;}fn(e);});}
function announce(t,voice=true){const e=$("message");if(e)e.textContent=t;const tip=$("stageTip");if(tip)tip.textContent=t;if(voice)talk("success");}
function wallet(){let n=nature();$("coins").textContent=num(n.coins)+" coins";$("eggBalance").textContent="🐾 "+earnedCount()+" / "+all.length+" discoveries";$("passBalance").textContent=all.filter(d=>owned(d.id)).length+" friends home";}
function renderFilters(){const host=$("filters");host.replaceChildren();["All","My friends","Dinosaurs","Farm","Wildlife","Birds","Water","Bugs"].forEach(f=>{let b=document.createElement("button");b.textContent=f;b.setAttribute("aria-pressed",String(f===filter));b.onclick=()=>{filter=f;renderFilters();renderCollection();};host.append(b);});}
function renderCollection(){$("colCount").textContent=all.filter(d=>owned(d.id)).length+" / "+all.length;const host=$("collection");host.replaceChildren();all.filter(d=>filter==="All"||(filter==="My friends"?owned(d.id):d.group===filter)).forEach(d=>{const own=owned(d.id),ready=!!sourceFor(d),b=document.createElement("button");b.className="collect"+(!ready?" locked":"")+(d.id===(view==="reward"?sel:s.active)?" sel":"");let image=document.createElement("div");image.className="pet-thumb";image.style.cssText=thumb(d);let label=document.createElement("span");label.textContent=d.name;let status=document.createElement("small");status.className="collect-status";status.textContent=own?"✓ My friend":ready?(d.birth==="egg"?"🥚 Ready to hatch":"✓ Ready to welcome"):"🔒 Master its island discovery (3 of 3)";b.append(image,label,status);b.setAttribute("aria-label",d.name+", "+status.textContent);b.onclick=()=>{if(own){s.active=d.id;view="pet";save();render();talk("care");}else{sel=d.id;step=0;view="reward";render();talk(ready?(d.birth==="egg"?"hatch":"adopt"):"locked");}document.getElementById("stage").scrollIntoView({block:"nearest",behavior:"instant"});};host.append(b);});}
function getWardrobe(id){return A.outfit(id).Hats==="party";}
function legacyWardrobe(id){let n=nature();if(!Array.isArray(n.owned)||!n.owned.includes("party"))return false;if(!Object.hasOwn(s.wardrobe,id))return !!n.equipped?.party;return !!s.wardrobe[id];}
function commitReward(d){if(owned(d.id)||!sourceFor(d))return false;if(d.birth==="egg")s.hatched++;addPet(d.id);s.verifiedClaims[d.id]=true;s.active=d.id;save();return true;}
function goLink(d){const q=R.lookup.get(d.id),n=nature();return q&&q.zone<=num(n.unlocked)?"ezra-dino-island.html?v=19&zone="+q.zone+"&animal="+encodeURIComponent(d.id):"ezra-dino-island.html?v=19";}
function rewardPanel(){const d=lookup(sel),method=sourceFor(d),q=R.lookup.get(d.id),zone=q?window.EzraWorldData.zones[q.zone].name:"the island";
$("side").innerHTML='<h2>'+d.name+'</h2><p>'+d.fact+'</p><div class="pet-msg" id="message">'+(method?(d.birth==="egg"?"Tap the egg three times to hatch.":"You mastered its discovery! Welcome your new friend."):"🔒 Find this animal on "+zone+" and answer three different questions correctly on your first try.")+'</div><a class="wide" href="'+goLink(d)+'">🧭 '+(method?"Explore islands":"Find "+d.name)+'</a><button class="wide secondary" id="chooseOther">🐾 Choose another animal</button>'; $("chooseOther").onclick=()=>{$("collection").scrollIntoView({block:"start",behavior:"instant"});};
const store=document.createElement("div");store.className="pet-accessory-store";$("side").append(store);A.renderStore(store,{onBuy:wallet});
let host=$("stage"),overlay=document.createElement("div");overlay.className="reward-preview";overlay.innerHTML='<div><div class="reward-photo" style="'+thumb(d)+'"></div><h2>'+d.name+'</h2>'+(method?'<button type="button" class="reward-object '+(d.birth==="egg"?"egg":"crate")+'" data-step="'+step+'" id="rewardEgg" aria-label="'+(d.birth==="egg"?"Tap the egg three times to hatch":"Tap to welcome "+d.name)+'"></button><p>'+(d.birth==="egg"?"Tap the egg three times to hatch.":"Tap to open the carrier")+'</p><button class="reward-button" id="rewardBtn">'+(d.birth==="egg"?"Tap egg ("+step+"/3)":"Welcome "+d.name)+'</button>':'<div class="discovery-lock" aria-hidden="true">🔒</div><p>Master its island discovery (3 of 3) to unlock.</p><a class="reward-button" href="'+goLink(d)+'">🧭 Find on island</a>')+'</div>';host.append(overlay);
if(method){let busy=false;const tapReward=()=>{if(busy||!sourceFor(d))return;const obj=overlay.querySelector(".reward-object");if(d.birth==="egg"&&step<3){step++;obj.dataset.step=String(Math.min(step,2));obj.classList.remove("wobble");void obj.offsetWidth;obj.classList.add("wobble");if($("rewardBtn"))$("rewardBtn").textContent="Tap egg ("+step+"/3)";if(step<3){announce(step===1?"A little crack!":"Almost there!",false);talk("crack");return;}obj.classList.add("hatched");}busy=true;if(commitReward(d)){const finish=()=>{view="pet";render();sceneView?.act("celebrate");announce(d.name+" is your new friend!",false);talk("success");};if(d.birth==="egg")setTimeout(finish,420);else finish();}else busy=false;};bindRewardTap($("rewardEgg"),tapReward);bindRewardTap($("rewardBtn"),tapReward);}}
function meters(){const p=s.have[s.active];return [["h","Fed"],["p","Played"],["j","Happy"]].map(([k,l])=>'<div class="meterpet"><span>'+l+'</span><i><b style="width:'+clamp(Number(p[k])||0,0,100)+'%"></b></i></div>').join("");}
let careBusy=false;
function finishCare(act){const p=s.have[s.active],k=act==="feed"?"h":act==="play"?"p":"j";p[k]=clamp(num(p[k])+12,0,100);p.at=Date.now();if(act==="feed"&&s.snacks>0)s.snacks--;save();if($("meters"))$("meters").innerHTML=meters();careBusy=false;document.querySelectorAll("[data-act]").forEach(b=>b.disabled=false);announce({feed:"Yummy! That was a good snack.",play:"That was fun! Let's play again.",wash:"All clean!",pet:"Your friend feels loved."}[act],false);talk(act);}
function care(act){if(careBusy||view!=="pet"||!owned(s.active))return;const active=s.active,rt=renderToken;careBusy=true;document.querySelectorAll("[data-act]").forEach(b=>b.disabled=true);if(sceneView){announce({feed:"Come and eat!",play:"Chase the toy!",wash:"Bubble bath!",pet:"Come here, little friend!"}[act],false);sceneView.act(act,()=>{if(rt===renderToken&&active===s.active)finishCare(act);});}else finishCare(act);}
function buyPass(){let n=nature();if(num(n.coins)<30)return; n.coins=num(n.coins)-30;write(N,n);s.passPurchased++;save();wallet();renderCollection();document.getElementById("buyPass").disabled=num(n.coins)<30;announce("You bought a wildlife pass! Choose a new friend.");}
function petPanel(){const d=lookup(s.active);$("side").innerHTML='<h2>'+d.name+'</h2><p>'+d.fact+'</p><input class="pet-name" id="name" maxlength="18" aria-label="Name your animal" placeholder="Name your friend"><div id="meters">'+meters()+'</div><div class="care-grid">'+[["feed","🍽️","Feed"],["play","⚽","Play"],["wash","🫧","Wash"],["pet","💚","Pet"]].map(([id,icon,label])=>'<button class="care-btn" data-act="'+id+'"><span>'+icon+'</span>'+label+'</button>').join("")+'</div><div class="pet-msg" id="message" role="status">Tap the habitat to guide your friend.</div><div class="wardrobe"><h3>Wardrobe</h3>'+'<div id="petAccessories" class="pet-accessory-store"></div>'+'</div><h3>New friends</h3><p>Master each animal discovery with three different first-try correct answers to earn that animal.</p><button class="wide secondary" id="chooseNew">Choose a new friend</button>';
$("name").value=s.names[s.active]||"";$("name").onchange=()=>{s.names[s.active]=$("name").value.trim().slice(0,18);save();$("pname").textContent=displayName(s.active);};document.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>care(b.dataset.act));A.renderStore($("petAccessories"),{pet:d.id,onPreview:i=>{sceneView?.outfit(i?{...A.outfit(d.id),[i.category]:i.id}:null);announce(i?"Trying on "+i.name+". Not purchased.":"Saved outfit restored.",false);},onChange:()=>{s=read(KEY,s);lastSaved=JSON.parse(JSON.stringify(s));sceneView?.outfit();},onBuy:wallet});$("chooseNew").onclick=()=>{let d=all.find(x=>!owned(x.id)&&sourceFor(x))||all.find(x=>!owned(x.id));if(d){sel=d.id;step=0;view="reward";render();talk(sourceFor(d)?"ready":"locked");}else announce("You have welcomed every animal! Keep playing with your friends.");};}
function render(){renderToken++;careBusy=false;wallet();renderFilters();renderCollection();sceneView?.dispose();sceneView=null;let d=lookup(view==="reward"?sel:s.active),stage=$("stage");stage.innerHTML='<div class="stage-label"><span id="pname"></span><span>'+({water:"Aquatic habitat",farm:"Farm nursery",garden:"Butterfly garden",desert:"Desert habitat",jungle:"Rainforest",woodland:"Woodland",dino:"Dino valley"}[d.habitat])+'</span></div><div class="stage-tip" id="stageTip">Tap the ground to move · drag to look</div><div class="camera-tools"><button id="centerView" aria-label="Center view">◎</button></div>';$("pname").textContent=displayName(d.id);
if(view==="reward"){$("centerView").hidden=true;$("stageTip").hidden=true;rewardPanel();return;}
try{if(T&&owned(d.id))sceneView=new Habitat(stage,d,getWardrobe(d.id));}catch(e){console.warn("3D habitat unavailable",e);sceneView?.dispose();sceneView=null;}if(!sceneView){const fb=document.createElement("div");fb.className="fallback-art";fb.style.background="linear-gradient(#8daea0,#426951)";fb.innerHTML='<div class="pet-thumb" style="'+thumb(d)+'"></div>';stage.prepend(fb);const notice=document.createElement("div");notice.className="fallback-notice";notice.textContent="3D is unavailable on this device. You can still care for your friend using the buttons.";stage.append(notice);$("centerView").hidden=true;}
$("centerView").onclick=()=>sceneView?.center();if(view==="reward")rewardPanel();else petPanel();}
$("petHear").onclick=()=>talk(view==="reward"?(sourceFor(lookup(sel))?(lookup(sel).birth==="egg"?"hatch":"adopt"):"locked"):"care",true);
document.querySelector("[data-voice-toggle]")?.addEventListener("click",()=>{if(window.EzraVoice?.enabled===false)window.EzraHatcheryVoice?.stop();else talk(view==="reward"?"welcome":"care");});
window.addEventListener("pagehide",()=>{window.EzraHatcheryVoice?.stop();sceneView?.dispose();});function reloadPet(){s=read(KEY,s);s.have=s.have||{};s.names=s.names||{};s.wardrobe=s.wardrobe||{};s.order=s.order||[];lastSaved=JSON.parse(JSON.stringify(s));if(view==="pet"&&!owned(s.active))selectInitial();render();}window.addEventListener("storage",e=>{if(e.key===N||e.key===KEY)reloadPet()});window.addEventListener("pageshow",e=>{if(e.persisted)reloadPet()});

/* Articulated family-specific animal rigs. Every animal has a real head,
   front-facing eyes, an accessory joint, and moving limbs/fins/wings. */
function rigBounds(root,project){root.updateMatrixWorld(true);let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;root.traverse(o=>{if(!o.isMesh||!o.visible||!o.geometry)return;for(let a=o.parent;a&&a!==root;a=a.parent)if(!a.visible)return;o.geometry.computeBoundingBox();let b=o.geometry.boundingBox;if(!b)return;for(let x of [b.min.x,b.max.x])for(let y of [b.min.y,b.max.y])for(let z of [b.min.z,b.max.z]){let v=new T.Vector3(x,y,z).applyMatrix4(o.matrixWorld);if(project)v.project(project);minX=Math.min(minX,v.x);maxX=Math.max(maxX,v.x);minY=Math.min(minY,v.y);maxY=Math.max(maxY,v.y);minZ=Math.min(minZ,v.z);maxZ=Math.max(maxZ,v.z);}});return {minX,minY,minZ,maxX,maxY,maxZ};}
function rigSize(root){let b=rigBounds(root);return new T.Vector3(b.maxX-b.minX,b.maxY-b.minY,b.maxZ-b.minZ);}
const rigScreenBounds=(root,camera)=>rigBounds(root,camera);
function circleGeometry(radius,segments){let p=[0,0,0],uv=[.5,.5],ix=[];for(let i=0;i<=segments;i++){let a=i/segments*Math.PI*2;p.push(radius*Math.cos(a),radius*Math.sin(a),0);uv.push(.5+.5*Math.cos(a),.5+.5*Math.sin(a));if(i>0)ix.push(0,i,i+1);}let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
function ringGeometry(radius,tube,radial,segments){let p=[],ix=[];for(let i=0;i<=segments;i++)for(let j=0;j<=radial;j++){let a=i/segments*6.2831853,b=j/radial*6.2831853,r=radius+tube*Math.cos(b);p.push(r*Math.cos(a),r*Math.sin(a),tube*Math.sin(b));if(i&&j){let k=i*(radial+1)+j,n=k-radial-1;ix.push(n-1,k-1,k,n-1,k,n);}}let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;}
function makeRig(d){
 const id=d.model,root=new T.Group(),body=new T.Group(),head=new T.Group();root.add(body);body.add(head);
 const geos={sphere:new T.SphereGeometry(1,24,18),cone:new T.CylinderGeometry(0,1,1,18),cyl:new T.CylinderGeometry(1,1,1,18),box:new T.BoxGeometry(1,1,1)};
 const cache=new Map();const textures=[];const limbs=[],wings=[],tail=new T.Group();body.add(tail);
 const base=d.color,light=new T.Color(base).lerp(new T.Color("#fff3d5"),.50).getStyle(),dark=new T.Color(base).multiplyScalar(.58).getStyle();
 function textured(kind){
  if(cache.has("tex:"+kind))return cache.get("tex:"+kind);
  if(typeof document==="undefined")return null;const c=document.createElement("canvas");c.width=c.height=128;let x=c.getContext("2d");if(!x)return null;
  x.fillStyle="#deddd5";x.fillRect(0,0,128,128);let n=53;const r=()=>{n=(Math.imul(n,1664525)+1013904223)|0;return (n>>>0)/4294967296;};
  if(kind==="scale"){for(let y=0;y<128;y+=8)for(let k=0;k<128;k+=9){x.fillStyle=r()>.5?"#aeb7af":"#eeeeea";x.beginPath();x.ellipse(k+((y/8)%2)*4,y,4.3,3.8,0,0,6.283);x.fill();}}
  else for(let i=0;i<2600;i++){x.strokeStyle=r()>.5?"#86847c35":"#fffce657";x.beginPath();let a=r()*128,b=r()*128;x.moveTo(a,b);x.lineTo(a+(r()-.5)*2,b+1+r()*4);x.stroke();}
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=1000;tex.repeat.set(2,2);textures.push(tex);cache.set("tex:"+kind,tex);return tex;
 }
 let kind=mammals.has(id)?"fur":birds.has(id)?"feather":"scale";if(d.group==="Bugs"||fish.has(id)||id==="dolphin"||id==="manta")kind="";
 function mat(col,k=""){let key=col+"|"+k;if(!cache.has(key))cache.set(key,window.EzraFoundation.surface({color:col,map:k?textured(k):null}));return cache.get(key);}
 function m(parent,shape,c,x,y,z,sx,sy,sz,k=""){const o=new T.Mesh(geos[shape],mat(c,k));o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);o.castShadow=true;o.receiveShadow=true;return o;}
 const ell=(p,c,x,y,z,a,b,e,k="")=>m(p,"sphere",c,x,y,z,a,b,e,k);
 const bar=(p,c,a,b,r,rr=r)=>{let aa=new T.Vector3(...a),bb=new T.Vector3(...b),v=bb.clone().sub(aa),o=m(p,"cyl",c,(aa.x+bb.x)/2,(aa.y+bb.y)/2,(aa.z+bb.z)/2,r,v.length(),rr);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;};
 function cone(p,col,a,b,r){let aa=new T.Vector3(...a),bb=new T.Vector3(...b),v=bb.clone().sub(aa),o=m(p,"cone",col,(aa.x+bb.x)/2,(aa.y+bb.y)/2,(aa.z+bb.z)/2,r,v.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;}
 function eye(side,x,y,z,r){const eye=new T.Group();eye.position.set(side*x,y,z);eye.rotation.y=side*-.35;head.add(eye);ell(eye,"#f6eedc",0,0,0,r*.88,r,r*.65);ell(eye,"#283126",side*.008,0,-r*.53,r*.48,r*.65,r*.28);ell(eye,"#fffdf5",-r*.14,r*.14,-r*.72,r*.16,r*.16,r*.12);return eye;}
 function eyes(x,y,z,r){for(const side of [-1,1])eye(side,x,y,z,r);}
 function leg(x,y,z,h,width,col=base,foot=dark){const g=new T.Group();g.position.set(x,y,z);body.add(g);ell(g,col,0,-h*.22,0,width*1.16,h*.38,width*1.12,kind);ell(g,col,0,-h*.62,.02,width*.72,h*.37,width*.73,kind);ell(g,foot,0,-h*.92,-width*.22,width*.95,width*.60,width*1.45);limbs.push(g);return g;}
 function ear(x,y,z,len,width,col=base){for(const side of [-1,1]){let o=ell(head,col,side*x,y,z,width,len,width*.67,kind);o.rotation.z=-side*.25;let inner=ell(head,light,side*x,y+.015,z-width*.53,width*.58,len*.65,width*.20);inner.rotation.z=-side*.25;}}
 function segmentedTail(col,y,z,length,width){tail.position.set(0,y,z);for(let i=0;i<7;i++){const t=i/7,w=width*(1-t*.88);ell(tail,col,0,Math.sin(t*2)*.09,t*length,w,w*.76,length*.19,kind);}}
 let hatY=.45,hatZ=0,hatRadius=.2,swim=d.habitat==="water",air=false;
 if(d.group==="Bugs"){
  body.position.y=.16;ell(body,dark,0,.30,-.16,.19,.17,.28);ell(body,base,0,.29,.31,id==="ant"?.28:.37,.27,id==="dragonfly"?.76:.48,kind);
  head.position.set(0,.33,-.45);ell(head,id==="grasshopper"?base:dark,0,0,0,.20,.20,.23);eyes(.14,.06,-.16,.068);
  for(const sgn of [-1,1]){bar(head,dark,[sgn*.07,.12,-.10],[sgn*.19,.37,-.18],.022);ell(head,dark,sgn*.19,.37,-.18,.04,.04,.04);
   for(let j=0;j<3;j++){let pivot=new T.Group();pivot.position.set(sgn*.12,.23,-.18+j*.22);body.add(pivot);let reach=id==="grasshopper"&&j===2?.60:.36;bar(pivot,dark,[0,0,0],[sgn*reach*.55,.10,.04],.026);bar(pivot,dark,[sgn*reach*.55,.10,.04],[sgn*reach,-.17,.12],.023);limbs.push(pivot);}
   if(["butterfly","bee","dragonfly"].includes(id)){air=true;for(let j=0;j<2;j++){let wing=new T.Group();wing.position.set(sgn*.14,.42,-.10+j*.28);body.add(wing);let w=id==="butterfly"?.54:.39;let surface=ell(wing,id==="butterfly"?"#de9241":"#d5e7e1",sgn*w*.65,.06,.02,w,.045,id==="dragonfly"?.17:.31);surface.rotation.y=sgn*(j?-.32:.32);if(id==="butterfly"){ell(wing,"#302d27",sgn*w*.91,.079,.02,w*.23,.026,.19);ell(wing,"#f4d9a0",sgn*w*.98,.096,.02,.075,.017,.08);}wings.push({g:wing,side:sgn});}}
  }
  if(id==="ladybug"){ell(body,"#b92426",0,.38,.18,.40,.31,.51);bar(body,"#342b24",[0,.68,-.18],[0,.68,.54],.016);for(let a of [-1,1])for(let i=0;i<3;i++)ell(body,"#302924",a*.19,.63-.01*i,-.09+i*.21,.074,.025,.074);}
  if(id==="bee")for(let i=0;i<3;i++)ell(body,"#4a3828",0,.32,.10+i*.22,.365,.28,.06);
  hatY=.19;hatRadius=.14;
 }else if(fish.has(id)||id==="dolphin"||id==="manta"||id==="plesiosaur"){
  const isRay=id==="manta",isDol=id==="dolphin",isPles=id==="plesiosaur";swim=true;body.position.y=.44;
  ell(body,base,0,.48,0,isRay?.95:.34,isRay?.14:.45,.84,kind);ell(body,light,0,.25,-.04,isRay?.8:.30,.20,.70);
  head.position.set(0,.50,-.64);ell(head,base,0,0,0,isRay?.37:.32,.32,.37,kind);ell(head,light,0,-.15,-.17,.24,.13,.29);
  if(isDol)ell(head,base,0,-.09,-.36,.18,.10,.29);if(isPles){head.position.set(0,1.15,-1.05);bar(body,base,[0,.6,-.44],[0,1.12,-1],.20);ell(head,base,0,0,-.20,.22,.18,.32);}
  eyes(isRay?.24:.23,.09,-.19,.072);tail.position.set(0,.47,.67);ell(tail,base,0,0,.27,.12,.15,.42);
  if(isDol||isRay||isPles){ell(tail,base,0,.02,.62,.40,.07,.20);if(isRay){ell(tail,dark,0,.02,.62,.045,.045,.56);}}
  else {cone(tail,base,[0,0,.16],[0,.40,.56],.21);cone(tail,base,[0,0,.16],[0,-.30,.55],.21);}
  for(let j of [-1,1]){let fin=new T.Group();fin.position.set(j*.24,.34,.08);body.add(fin);let o=ell(fin,base,j*(isRay?.65:.35),0,0,isRay?.76:.39,.065,.31);o.rotation.y=j*.34;wings.push({g:fin,side:j});if(isPles)ell(body,base,j*.50,.31,.48,.42,.065,.27);}
  if(!isRay&&!isPles)cone(body,base,[0,.80,.08],[0,1.13,.30],.26);
  if(id==="clownfish")for(let i=0;i<2;i++){let band=ell(body,"#fff6e5",0,.48,-.22+i*.43,.35,.46,.09);ell(body,"#4a302a",0,.48,-.12+i*.43,.354,.462,.025);}
  hatY=.30;hatRadius=.20;
 }else if(birds.has(id)||id==="pteranodon"){
  air=["hummingbird","pteranodon"].includes(id);const owl=id==="owl",duck=id==="duck",chick=id==="chick",ptera=id==="pteranodon";
  ell(body,base,0,.63,0,.35,.43,.55,kind);ell(body,light,0,.54,-.16,.31,.31,.36,kind);head.position.set(0,1.08,-.36);ell(head,id==="eagle"?"#f1e9d5":base,0,0,0,owl?.38:.29,.31,.30,kind);eyes(owl?.17:.19,.06,-.24,owl?.13:.074);
  const beak=id==="hummingbird"?.43:ptera?.47:duck?.24:.13;cone(head,"#d6aa53",[0,-.05,-.22],[0,-.09,-.35-beak],.12);
  if(owl)ear(.24,.26,0,.13,.075);if(ptera)cone(head,base,[0,.13,.05],[0,.35,.48],.11);
  for(const side of [-1,1]){let wing=new T.Group();wing.position.set(side*.30,.67,.06);body.add(wing);ell(wing,id==="macaw"?"#316e9d":base,side*.25,.02,.13,ptera?.68:.35,.11,.43,kind);for(let k=0;k<5;k++)ell(wing,id==="macaw"?(k%2?"#d6ae56":"#387c97"):dark,side*(.18+k*.045),-.025,.29+k*.03,.055,.06,.19,kind);wings.push({g:wing,side});let l=leg(side*.16,.41,.06,.36,.055,"#c5a16b","#b58d52");for(let k=-1;k<=1;k++)ell(l,"#b98d55",k*.052,-.35,-.12,.025,.025,.12);}
  tail.position.set(0,.52,.40);if(id==="turkey")for(let i=0;i<9;i++){let a=(i-4)*.24,o=ell(tail,i%2?"#a58358":"#715d4a",Math.sin(a)*.58,.27+Math.cos(a)*.32,.15,.14,.48,.07,kind);o.rotation.z=-a;}
  else ell(tail,id==="macaw"?"#3a76a3":dark,0,0,.41,.15,.09,id==="macaw"?.57:.34,kind);
  hatY=.31;hatRadius=.18;
 }else if(["snappingturtle","seaturtle","tortoise","lizard","frog","ankylo"].includes(id)){
  const shelled=id.includes("turtle")||id==="tortoise"||id==="ankylo",frog=id==="frog";
  ell(body,base,0,.42,0,.43,.34,.63,kind);if(shelled){ell(body,"#777d4b",0,.59,.05,.49,.39,.64,"scale");for(let k=0;k<9;k++){let y=.78-Math.abs(k%3-1)*.07;ell(body,"#99985f",(k%3-1)*.24,y,-.32+Math.floor(k/3)*.28,.13,.075,.14,"scale");}}
  head.position.set(0,.47,-.62);ell(head,base,0,0,0,.25,.24,.32,kind);ell(head,light,0,-.12,-.18,.20,.10,.23);eyes(.18,.10,-.20,.068);
  if(frog){for(const j of [-1,1]){ell(head,base,j*.17,.17,-.03,.14,.16,.16);eye(j,.17,.20,-.14,.09);}}
  for(let j of [-1,1])for(let z of [-.33,.38]){let g=new T.Group();g.position.set(j*.35,.25,z);body.add(g);ell(g,base,j*.13,0,0,.24,.10,.30,kind);ell(g,dark,j*.18,-.07,-.13,.14,.06,.17);limbs.push(g);}
  segmentedTail(base,.37,.57,id==="ankylo"?1.05:id==="lizard"?1.1:.34,.16);if(id==="ankylo")ell(tail,dark,0,.08,1.05,.27,.24,.31,"scale");hatY=.22;hatRadius=.16;
 }else if(d.group==="Dinosaurs"&&["trex","chomper","galaxy","velociraptor","spinosaurus","para"].includes(id)){
  ell(body,base,0,.86,.19,.40,.53,.66,kind);ell(body,light,0,.77,-.08,.36,.39,.46,kind);head.position.set(0,1.40,-.43);ell(head,base,0,0,0,.43,.37,.43,kind);ell(head,base,0,-.05,-.36,.35,.21,.43,kind);ell(head,light,0,-.17,-.42,.31,.11,.33);eyes(.30,.08,-.31,.11);
  for(const side of [-1,1]){ell(head,dark,side*.20,.04,-.67,.052,.039,.032);leg(side*.29,.65,.17,.64,.16,base);let arm=new T.Group();arm.position.set(side*.30,.91,-.25);body.add(arm);ell(arm,base,side*.07,-.13,-.04,.11,.20,.13,kind);ell(arm,base,side*.08,-.23,-.16,.09,.08,.14);limbs.push(arm);}
  segmentedTail(base,.73,.63,1.05,.25);if(id==="spinosaurus")for(let i=0;i<6;i++)cone(body,dark,[0,1.25,-.25+i*.20],[0,1.60+(i>1&&i<5?.25:0),-.22+i*.20],.14);
  if(id==="para")cone(head,base,[0,.14,.16],[0,.38,.62],.15);if(id==="velociraptor")for(let i=0;i<6;i++)cone(body,light,[0,1.17,.0+i*.14],[0,1.38,.10+i*.14],.09);if(id==="galaxy")for(let i=0;i<9;i++)ell(body,"#eacb9c",(i%2?1:-1)*.35,.78+.20*Math.sin(i),-.20+Math.floor(i/2)*.18,.05,.05,.055);
  hatY=.36;hatRadius=.25;
 }else{
  const dino=d.group==="Dinosaurs",brach=id==="brachio",trike=id==="trike",stego=id==="stego",cow=id==="calf",pig=id==="piglet",lamb=id==="lamb",rabbit=id==="rabbit",deer=id==="fawn",goat=id==="kid",cat=id==="jaguar",fox=id==="fennec",beaver=id==="beaver",sloth=id==="sloth";
  let y=cow||deer||brach?1.02:rabbit?.54:.83,L=dino?.82:.67;
  ell(body,base,0,y,0,.43,.43,L,kind);ell(body,light,0,y-.14,-.14,.37,.29,.49,kind);
  head.position.set(0,y+.28,-L*.75);
  if(brach){bar(body,base,[0,y+.07,-.40],[0,2.05,-.73],.24,.20);head.position.set(0,2.08,-.78);}
  ell(head,base,0,0,0,.34,.34,.36,kind);let muzzle=ell(head,pig?"#bc8187":light,0,-.12,-.30,pig?.29:.23,.15,.20,kind);
  ell(head,pig?"#a86e73":dark,0,-.055,-.44,pig?.10:.13,.07,.06);if(pig)for(let j of [-1,1])ell(head,dark,j*.085,-.025,-.47,.036,.037,.022);
  eyes(.24,.06,-.24,.085);
  if(!dino){ear(.25,.26,.04,rabbit?.44:fox?.32:deer?.24:.16,rabbit?.092:.11);if(goat||cow)for(let j of [-1,1])cone(head,"#e0d2b6",[j*.20,.25,.02],[j*.25,.49,.07],.085);}
  if(trike){ell(head,base,0,.04,.22,.52,.49,.12,kind);for(let j of [-1,1])cone(head,"#eee0bf",[j*.22,.26,-.16],[j*.30,.55,-.56],.11);cone(head,"#eee0bf",[0,.08,-.37],[0,.25,-.64],.08);}
  for(let j of [-1,1])for(let z of [-L*.56,L*.56])leg(j*.26,y-.12,z,y-.08,rabbit?.12:cow?.115:.105,base,lamb||goat||cow||deer?"#61594b":dark);
  if(stego)for(let i=0;i<7;i++){let p=ell(body,dark,i%2?.10:-.10,y+.48,-.46+i*.19,.10,.28+(i<4?.10:0),.18,"scale");} 
  if(lamb)for(let i=0;i<21;i++){let a=i*2.39996,zz=-.48+(i%5)*.23;ell(body,"#eee6d5",Math.cos(a)*.32,y+.15+Math.sin(a)*.20,zz,.18,.18,.18,"fur");}
  if(cow||cat||deer)for(let i=0;i<12;i++){let side=i%2?1:-1,zz=-.54+Math.floor(i/2)*.20;ell(body,deer?"#fbecce":dark,side*.39,y+.07+Math.sin(i)*.15,zz,cat?.06:.085,cat?.046:.09,.075);}
  if(sloth)for(let j of [-1,1])ell(head,"#685a4b",j*.16,.025,-.26,.13,.105,.06,"fur");
  if(rabbit)ell(body,"#e4d8c3",0,y-.03,L,.18,.18,.16,"fur");else if(beaver){tail.position.set(0,.16,L);ell(tail,dark,0,0,.42,.24,.07,.43,"scale");}else segmentedTail(base,y-.16,L,dino?1.05:cat||fox?.72:.37,dino?.20:.10);
  hatY=.34;hatRadius=.20;if(trike){hatY=.52;hatZ=.10;}if(rabbit){hatY=.39;hatRadius=.13;}
 }
 // Real cone, ribbon and pom-pom attached to the animated head joint.
 const hat=new T.Group();head.add(hat);hat.position.set(0,hatY,hatZ);let coneHat=m(hat,"cone","#efca6e",0,hatRadius*1.28,0,hatRadius,hatRadius*2.6,hatRadius);m(hat,"cyl","#397e79",0,.025,0,hatRadius*1.04,.055,hatRadius*1.04);ell(hat,"#f6e0b3",0,hatRadius*2.62,0,.07,.07,.07);for(let i=0;i<7;i++){let a=i*2.4,h=.12+(i%3)*hatRadius*.52,r=hatRadius*(1-h/(hatRadius*2.6));ell(hat,i%2?"#b76d60":"#3d827e",Math.cos(a)*r,h,Math.sin(a)*r,.031,.035,.031);}hat.visible=false;
 root.updateMatrixWorld(true);const size=rigSize(body);let scale=(d.group==="Bugs"?2.15:3.15)/Math.max(size.x,size.y,size.z,.01);root.scale.setScalar(scale);
 let phase=0;
 return {root,body,head,hat,swim,air,limbs,wings,animate(dt,moving,action){phase+=dt;const walk=moving?(swim?3:6):1.9;
  for(let i=0;i<limbs.length;i++)limbs[i].rotation.x=Math.sin(phase*walk+i*Math.PI)* (moving?.40:.025);
  for(const w of wings)w.g.rotation.z=w.side*Math.sin(phase*(air?9:swim?4:3))*(air?.56:moving?.24:.05);
  tail.rotation.y=Math.sin(phase*(swim?4:3))*(moving?.32:.13);
  head.rotation.x=action==="feed"?.23+.10*Math.sin(phase*8):action==="pet"?-.08+.12*Math.sin(phase*5):.035*Math.sin(phase*2);
  head.rotation.z=action==="pet"?.09*Math.sin(phase*5):.025*Math.sin(phase*1.2);
  root.position.y=(swim?.22+Math.sin(phase*1.7)*.10:air?.31+Math.sin(phase*4)*.10:Math.abs(Math.sin(phase*walk))*(moving?.065:.018))+(action==="celebrate"?Math.abs(Math.sin(phase*6))*.24:0);
 },dispose(){for(const g of Object.values(geos))g.dispose();for(const [k,v] of cache)if(!k.startsWith("tex:"))v.dispose();for(const t of textures)t.dispose();}};
}
class Habitat{
 constructor(host,d,party){
  this.host=host;this.d=d;this.disposed=false;this.action=null;this.target=null;this.turnAngle=.32;this.wantAngle=.32;this.pitch=.48;this.wantPitch=.48;this.focus=new T.Vector3();this.foliage=[];this.modelReady=false;this.bounds=null;this.objects=[];this.materials=[];this.tex=[];this.fx=[];this.clock=0;this.last=performance.now();this.reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  this.renderer=window.EzraFoundation.renderer("sanctuary");
  const can=this.renderer.domElement;can.className="habitat-canvas";can.setAttribute("aria-label",d.name+" habitat. Tap ground to walk, or tap animal to pet.");host.prepend(can);this.canvas=can;
  this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(43,1,.1,65);const water=d.habitat==="water",desert=d.habitat==="desert";
  this.scene.background=new T.Color(water?"#638f95":desert?"#c4c7b3":"#c4ddd2");if(T.Fog)this.scene.fog=new T.Fog(this.scene.background,10,29);
  this.scene.add(new T.HemisphereLight(water?"#dbf8f6":"#fff4d5","#607761",2.1));const sun=new T.DirectionalLight(water?"#d1f6f4":"#fff1d7",3.0);sun.position.set(-6,9,-3);window.EzraFoundation.shadowSun(sun,{radius:8});this.scene.add(sun);const fill=new T.DirectionalLight("#a8d5e0",1.0);fill.position.set(4,5,5);this.scene.add(fill);
  this.groundMat=this.material(water?"#659b91":desert?"#bd9d70":"#7ca36c");let floor=this.mesh(circleGeometry(12,64),this.groundMat,0,-.04,0);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;this.floor=floor;this.terrainTexture();
  // Habitat perimeter, plants, rocks and a real enrichment area.
  this.environment();
  this.rig=makeRig(d);this.rig.root.position.set(0,0,0);this.rig.root.rotation.y=Math.PI;this.scene.add(this.rig.root);this.rig.hat.visible=false;this.rig.root.updateMatrixWorld(true);this.bounds=new T.Box3().setFromObject(this.rig.root);this.outfit();
  if(window.EzraAnimalModels){
   const legacy=this.rig,owner=this;
   const size=d.group==="Bugs"?1.35:({chick:1.1,duck:1.45,cardinal:1.2,hummingbird:1.0,rabbit:1.45,frog:1.25,ant:1.0,clownfish:1.25,galaxy:2.0}[d.id]|| (d.group==="Dinosaurs"?2.85:2.15));
   window.EzraAnimalModels.load(d.id,size).then(real=>{
    if(owner.disposed){real.dispose();return;}
    const r=legacy.root,hat=legacy.hat;A.dispose(owner.accessories);owner.accessories=null;hat.removeFromParent();legacy.body.visible=false;r.scale.setScalar(1);r.add(real.root);
    // Some generated flying insects arrive upright like a mounted specimen.
    // Rotate the wing plane into a natural flight posture before computing bounds.
    if(d.id==="dragonfly"&&real.box.getSize(new T.Vector3()).z<.25){
      const holder=new T.Group();real.root.remove(real.model);holder.add(real.model);real.root.add(holder);holder.rotation.x=-Math.PI/2;holder.updateMatrixWorld(true);
      real.root.removeFromParent();real.root.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(holder),center=bb.getCenter(new T.Vector3());holder.position.set(-center.x,-bb.min.y,-center.z);real.root.updateMatrixWorld(true);real.box=new T.Box3().setFromObject(holder);r.add(real.root);real.root.updateMatrixWorld(true);
    }
    const b=real.box,extent=b.getSize(new T.Vector3());
    // Fit the hat onto front-facing head geometry, not the tallest wing, sail or tail.
    const head=owner.headSurface(real);
    hat.position.copy(head);hat.scale.setScalar(clamp(Math.min(extent.x,extent.y)*.52,.19,1.12));real.root.add(hat);hat.visible=false;
    owner.bounds=b.clone();owner.modelReady=true;
    owner.rig={...legacy,root:r,hat,animate(dt,moving,action){real.animate(dt,moving,action);r.position.y=legacy.swim?.22:d.id==="dragonfly"?.66:legacy.air?.16:0;},dispose(){real.dispose();legacy.dispose();}};
    owner.real=real;owner.headAnchor=head;owner.outfit();r.userData.realAnimal=d.id;
   }).catch(e=>{console.warn("Wildlife model unavailable",d.id,e.message);});
  }
  this.ball=this.mesh(new T.SphereGeometry(.26,24,18),this.material("#cf824c"),2,.25,1);this.ball.castShadow=true; const stripe=this.mesh(ringGeometry(.255,.022,8,32),this.material("#f6e3bb"),0,0,0,this.ball);stripe.rotation.y=Math.PI/2;
  this.bowl=this.mesh(new T.CylinderGeometry(.44,.34,.18,36),this.material("#527d79"),-2,.10,.9);this.bowl.castShadow=true;this.mesh(new T.CylinderGeometry(.38,.38,.04,32),this.material("#cba883"),0,.095,0,this.bowl);this.food=new T.Group();this.bowl.add(this.food);this.food.visible=false;for(let i=0;i<9;i++){let a=i*2.4;this.mesh(new T.SphereGeometry(.075,10,8),this.material("#c8a279"),Math.cos(a)*.23,.16,Math.sin(a)*.23,this.food);}
  this.ring=this.mesh(ringGeometry(.37,.025,8,36),this.material("#f5de91"),0,.04,0);this.ring.rotation.x=-Math.PI/2;this.ring.visible=false;
  this.pointer=null;
  can.addEventListener("pointerdown",e=>{if(view!=="pet"||this.disposed||e.button!==0&&e.pointerType==="mouse")return;if(this.pointer)return;this.pointer={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false};try{can.setPointerCapture(e.pointerId)}catch(_){}});
  can.addEventListener("pointermove",e=>{let p=this.pointer;if(!p||p.id!==e.pointerId)return;let dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.hypot(dx,dy)>5||p.drag){p.drag=true;this.turn(-dx*.008);this.wantPitch=clamp(this.wantPitch+dy*.004,.24,.83);p.x=e.clientX;p.y=e.clientY;}});
  can.addEventListener("pointerup",e=>{let p=this.pointer;if(!p||p.id!==e.pointerId)return;this.pointer=null;if(!p.drag)this.tap(e.clientX,e.clientY);});for(const ev of ["pointercancel","lostpointercapture"])can.addEventListener(ev,()=>this.pointer=null);
  this.resize=new ResizeObserver(()=>this.size());this.resize.observe(host);this.size();this.updateCamera(0,true);this.frameId=requestAnimationFrame(t=>this.frame(t));
 }
 material(c,extra={}){const m=window.EzraFoundation.surface({color:c,...extra});this.materials.push(m);return m;}
 mesh(g,m,x,y,z,parent=this.scene){let o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);this.objects.push(g);return o;}
 terrainTexture(){const img=new Image();img.onload=()=>{if(this.disposed)return;let c=document.createElement("canvas");c.width=c.height=512;let x=c.getContext("2d");if(!x)return;const slot=this.d.habitat==="desert"?2:this.d.habitat==="water"?1:0,w=img.width/2,h=img.height/2;x.drawImage(img,(slot%2)*w,Math.floor(slot/2)*h,w,h,0,0,512,512);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=1000;tex.repeat.set(8,8);tex.anisotropy=Math.min(this.renderer.capabilities.getMaxAnisotropy(),8);this.tex.push(tex);this.groundMat.map=tex;this.groundMat.needsUpdate=true;};img.src="assets/terrain-textures.png";}
 environment(){
  const h=this.d.habitat,water=h==="water",desert=h==="desert",farm=h==="farm";const rock=this.material(water?"#688b86":"#a3a698"),rock2=this.material(desert?"#b48960":"#858e7d");
  let seed=125;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
  for(let i=0;i<26;i++){const a=i*2.39996,r=5.5+rand()*3.5,x=Math.cos(a)*r,z=Math.sin(a)*r;let o=this.mesh(new T.SphereGeometry(.4+rand()*.8,10,8),i%2?rock:rock2,x,0,z);o.scale.set(1.3,.5+rand()*.55,1.1);o.rotation.set(rand(),rand()*6,rand());o.receiveShadow=true;}
  if(water){const green=this.material("#497b69"),coral=this.material("#bf826c"),kelp=this.material("#5b8c58");
   for(let i=0;i<14;i++){let a=i*2.39996,r=5+rand()*3,x=Math.cos(a)*r,z=Math.sin(a)*r;for(let j=0;j<4;j++){const length=.55+rand()*1.25,o=this.mesh(new T.SphereGeometry(1,12,8),j%2?kelp:green,x+(j-2)*.16,length*.5,z);o.scale.set(.09,length,.15);o.rotation.z=(j-2)*.27;}if(i%3===0){for(let k=0;k<4;k++){let o=this.mesh(new T.CylinderGeometry(.075,.10,.65+rand(),12),coral,x+(k-1)*.24,.43,z+.22);o.rotation.z=(k-1.5)*.40;}}}
   const rippleMat=new T.MeshBasicMaterial({color:"#9ac4b4",transparent:true,opacity:.17,depthWrite:false});this.materials.push(rippleMat);for(let i=0;i<10;i++){let o=this.mesh(ringGeometry(1.1+rand()*.9,.025,5,36),rippleMat,(rand()-.5)*15,.0,(rand()-.5)*15);o.rotation.x=-Math.PI/2;}
  }else{
   // Real botanical cutouts from the island's existing atlas, positioned around
   // a freely navigable 3D space. No rectangular photographic animal card.
   window.EzraFoliage?.load(T,ts=>{if(this.disposed||!ts)return;for(let i=0;i<(desert?10:23);i++){let a=i*2.39996,r=6+rand()*4,x=Math.cos(a)*r,z=Math.sin(a)*r,k=desert?5:h==="jungle"?[0,2,3][i%3]:farm?[4,5,2][i%3]:[2,1,4,5][i%4];let height=k<3?3.4+rand()*2.1:.8+rand()*.9;let o=window.EzraFoliage.use(T,ts[k],this.scene,x,-.025,z,height*(k===0?.8:1.08),height);this.materials.push(o.material);this.foliage.push(o);}});
   if(farm){let wood=this.material("#927156"),red=this.material("#aa6451"),roof=this.material("#6c7a68");let barn=this.mesh(new T.BoxGeometry(3.6,2.2,2.3),red,-5,1,-4.8);barn.castShadow=true;let r=this.mesh(new T.CylinderGeometry(0,2.75,1.25,4),roof,-5,2.6,-4.8);r.rotation.y=Math.PI/4;let door=this.mesh(new T.BoxGeometry(1.04,1.35,.09),wood,-5,.67,-3.61);for(let i=0;i<7;i++){this.mesh(new T.BoxGeometry(.13,1.03,.13),wood,-7+i*.53,.5,2.3);}for(let j of [.25,.74])this.mesh(new T.BoxGeometry(3.3,.10,.12),wood,-5.4,j,2.3);}
   else if(!desert){let pond=this.mesh(circleGeometry(1.35,54),this.material("#77b3b2",{roughness:.24}),-4.4,.005,-1.7);pond.rotation.x=-Math.PI/2;for(let i=0;i<11;i++){let a=i*6.283/11;let o=this.mesh(new T.SphereGeometry(.25,10,7),rock,-4.4+Math.cos(a)*1.33,.09,-1.7+Math.sin(a)*1.33);o.scale.set(1.3,.55,1);}}
  }
 }
 size(){if(this.disposed)return;let w=Math.max(1,this.host.clientWidth),h=Math.max(1,this.host.clientHeight);this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();}
 turn(rad){this.wantAngle+=rad;}
 center(){this.wantAngle=.32+Math.round((this.turnAngle-.32)/(Math.PI*2))*Math.PI*2;this.wantPitch=.48;}
 headSurface(real){
  const b=real.box,e=b.getSize(new T.Vector3()),pts=[];
  real.root.updateMatrixWorld(true);const inv=real.root.matrixWorld.clone().invert();
  real.model.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;const a=o.geometry.attributes.position,m=inv.clone().multiply(o.matrixWorld),v=new T.Vector3(),stride=Math.max(1,Math.floor(a.count/12000));for(let i=0;i<a.count;i+=stride){v.fromBufferAttribute(a,i).applyMatrix4(m);if(v.z<b.min.z+e.z*.44&&Math.abs(v.x)<e.x*.38)pts.push(v.clone());}});
  pts.sort((a,b)=>b.y-a.y);const sample=pts.slice(0,Math.max(1,Math.ceil(pts.length*.035)));if(!sample.length)return new T.Vector3(0,b.max.y,b.min.z+e.z*.25);
  const top=sample.reduce((v,p)=>v.add(p),new T.Vector3()).divideScalar(sample.length);top.y-=.018;return top;
 }
 updateCamera(dt,force=false){
  const root=this.rig.root,b=this.bounds,ext=b.getSize(new T.Vector3());
  const smooth=force?1:1-Math.exp(-dt*8);
  this.turnAngle+=(this.wantAngle-this.turnAngle)*smooth;this.pitch+=(this.wantPitch-this.pitch)*smooth;
  const aim=new T.Vector3(root.position.x,root.position.y+ext.y*.50+.12,root.position.z);
  if(this.action?.kind==="feed"||this.action?.kind==="play"){const prop=this.action.kind==="feed"?this.bowl:this.ball;aim.x+=(prop.position.x-root.position.x)*.24;aim.z+=(prop.position.z-root.position.z)*.24;}
  this.focus.lerp(aim,smooth);
  const vfov=this.camera.fov*Math.PI/180,hfov=2*Math.atan(Math.tan(vfov/2)*this.camera.aspect),half=Math.min(vfov,hfov)/2;
  const desired=Math.max(3.35,(Math.max(ext.x,ext.y,ext.z)*.70+.55)/Math.tan(half));this.cameraRadius=force||!this.cameraRadius?desired:this.cameraRadius+(desired-this.cameraRadius)*smooth;const radius=this.cameraRadius;
  const h=radius*Math.cos(this.pitch);this.camera.position.set(this.focus.x+Math.sin(this.turnAngle)*h,this.focus.y+Math.sin(this.pitch)*radius,this.focus.z+Math.cos(this.turnAngle)*h);
  this.camera.lookAt(this.focus);this.camera.updateMatrixWorld(true);
  // Never let the foreground botanical sprites cover the animal or block taps.
  const axis=this.camera.position.clone().sub(this.focus),len=axis.length();axis.normalize();
  for(const o of this.foliage){const delta=o.position.clone().sub(this.focus),t=delta.dot(axis),side=delta.addScaledVector(axis,-t).length();const hidden=t>0&&t<len+1.7&&side<o.scale.x*.68+2.3; o.material.opacity+=((hidden?0:1)-o.material.opacity)*(force?1:1-Math.exp(-dt*12));o.visible=o.material.opacity>.035;}
 }
 outfit(preview=null){A.dispose(this.accessories);this.accessories=null;const out=preview||A.outfit(this.d.id);if(this.real){this.accessories=A.attach(this.real.root,this.d,this.real.box,this.headAnchor,out,T);}else{const r=this.rig,head=r.head;let box=new T.Box3().setFromObject(r.root);r.root.updateMatrixWorld(true);const inv=r.root.matrixWorld.clone().invert();const local=new T.Box3();for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])local.expandByPoint(new T.Vector3(x,y,z).applyMatrix4(inv));const pos=head.getWorldPosition(new T.Vector3()).applyMatrix4(inv);pos.y+=Math.max(.12,(local.max.y-local.min.y)*.12);this.accessories=A.attach(r.root,this.d,local,pos,out,T);}}
 tap(x,y){if(this.action)return;const r=this.canvas.getBoundingClientRect(),px=(x-r.left)/r.width*2-1,py=-(y-r.top)/r.height*2+1;this.camera.updateMatrixWorld();
  const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(px,py),this.camera);this.rig.root.updateMatrixWorld(true);
  const hits=ray.intersectObject(this.rig.root,true).filter(hit=>{for(let o=hit.object;o;o=o.parent){if(!o.visible)return false;if(o===this.rig.root)return true;}return false;});if(hits.length){care("pet");return;}
  const ndc=new T.Vector3(px,py,.5).unproject(this.camera),origin=this.camera.position.clone(),dir=ndc.sub(origin).normalize();if(dir.y>=-.001)return;const t=-origin.y/dir.y;if(t<0)return;const pos=origin.addScaledVector(dir,t);this.walk(pos.x,pos.z);}
 walk(x,z){this.target=new T.Vector3(clamp(x,-3.6,3.6),0,clamp(z,-3.1,3.1));this.ring.position.set(this.target.x,.04,this.target.z);this.ring.visible=true;}
 approach(obj,kind){
  const root=this.rig.root.position,b=this.bounds,front=Math.max(.25,-b.min.z),gap=front+(kind==="feed"?.44:.30)+.10;
  const dir=new T.Vector3(root.x-obj.position.x,0,root.z-obj.position.z);if(dir.lengthSq()<.01)dir.set(0,0,1);dir.normalize();
  const pos=obj.position.clone().addScaledVector(dir,gap);
  this.action.face=obj.position.clone();this.walk(pos.x,pos.z);
 }
 act(kind,done){if(this.disposed||this.action){done?.();return;}this.target=null;this.ring.visible=false;
  this.action={kind,done,time:0,phase:kind==="feed"||kind==="play"?"travel":"active"};
  if(kind==="feed"){this.food.visible=true;this.approach(this.bowl,kind);}
  if(kind==="play"){const a=this.clock*2.4+.5;this.ball.position.set(Math.cos(a)*1.65,.26,Math.sin(a)*1.35);this.approach(this.ball,kind);}
  if(kind==="wash"||kind==="celebrate")this.burst(kind);
 }
 burst(kind){for(let i=0;i<16;i++){const bubble=kind==="wash",m=this.material(bubble?"#b5e2e4":"#efcc79",{transparent:true,opacity:.75,roughness:.18});let o=this.mesh(new T.SphereGeometry(bubble?.09:.055,12,8),m,this.rig.root.position.x+(Math.random()-.5)*1.2,Math.random()*1.5,this.rig.root.position.z+(Math.random()-.5)*1.2);this.fx.push({o,m,t:0,life:1.1+Math.random()*.8});}}
 frame(now){
  if(this.disposed)return;window.EzraFoundation.advance(now,this.last,dt=>this.step(dt));this.last=now;this.renderer.render(this.scene,this.camera);this.frameId=requestAnimationFrame(t=>this.frame(t));
 }
 step(dt){this.clock+=dt;
  const root=this.rig.root;let moving=false;if(this.target){let dx=this.target.x-root.position.x,dz=this.target.z-root.position.z,len=Math.hypot(dx,dz);if(len<.07){this.target=null;this.ring.visible=false;if(this.action?.phase==="travel"){this.action.phase="active";this.action.time=0;}}else{let v=Math.min(len,dt*2.7);root.position.x+=dx/len*v;root.position.z+=dz/len*v;let aim=Math.atan2(-dx,-dz),diff=Math.atan2(Math.sin(aim-root.rotation.y),Math.cos(aim-root.rotation.y));root.rotation.y+=diff*(1-Math.exp(-dt*9));moving=true;}}
  if(this.action?.phase==="active"){const a=this.action;a.time+=dt;if(a.face){const aim=Math.atan2(root.position.x-a.face.x,root.position.z-a.face.z),diff=Math.atan2(Math.sin(aim-root.rotation.y),Math.cos(aim-root.rotation.y));root.rotation.y+=diff*(1-Math.exp(-dt*12));}
  if(a.kind==="play"){this.ball.position.y=.26+Math.abs(Math.sin(a.time*8))*.25;const away=this.ball.position.clone().sub(root.position);away.y=0;away.normalize();this.ball.position.addScaledVector(away,dt*.43);this.ball.rotation.x+=dt*2;}if(a.kind==="wash"&&Math.floor(a.time*6)!==Math.floor((a.time-dt)*6)&&a.time<.9)this.burst("wash");if(a.time>(a.kind==="feed"?1.1:a.kind==="wash"?1.6:1.0)){if(a.kind==="feed")this.food.visible=false;if(a.kind==="play")this.ball.position.y=.26;this.action=null;a.done?.();}}
  this.rig.animate(this.reduced?0:dt,moving,this.action?.phase==="active"?this.action.kind:"");
  for(let i=this.fx.length-1;i>=0;i--){let f=this.fx[i];f.t+=dt;f.o.position.y+=dt*.72;f.m.opacity=clamp(1-f.t/f.life,0,.7);if(f.t>f.life){f.o.removeFromParent();f.o.geometry.dispose();f.m.dispose();this.fx.splice(i,1);}}
  this.updateCamera(dt);
 }
 dispose(){if(this.disposed)return;this.disposed=true;cancelAnimationFrame(this.frameId);this.resize?.disconnect();A.dispose(this.accessories);this.rig?.dispose();for(const g of this.objects)g.dispose();for(const m of this.materials)m.dispose();for(const t of this.tex)t.dispose();this.renderer?.dispose();this.renderer?.forceContextLoss();this.canvas?.remove();}
}
function selectInitial(){const requested=new URLSearchParams(location.search).get("animal")||(location.hash==="#chomper"?"chomper":null);const d=requested&&all.find(x=>x.id===requested);if(d){if(owned(d.id)){s.active=d.id;view="pet";}else{sel=d.id;view="reward";}return;}if(owned(s.active)){view="pet";return;}const own=all.find(x=>owned(x.id));if(own&&location.hash!=="#eggs"){s.active=own.id;view="pet";return;}view="reward";sel=(all.find(x=>sourceFor(x)&&!owned(x.id))||all[0]).id;}
selectInitial();save();
render();if(new URLSearchParams(location.search).has("shop"))document.querySelector(".pet-accessory-store")?.scrollIntoView({block:"start"});
document.addEventListener("pointerdown",()=>{if(window.__ezHatchWelcome)return;window.__ezHatchWelcome=true;talk(view==="reward"?(sourceFor(lookup(sel))?(lookup(sel).birth==="egg"?"hatch":"adopt"):"locked"):"welcome");},{once:true,passive:true});
window.EzraPet={get scene(){return sceneView},get state(){return s},get catalog(){return all},get passes(){return passes()},get earned(){return earned()},render,care,lookup,makeRig,earnedFrom:earned,canClaim:sourceFor};
})();
