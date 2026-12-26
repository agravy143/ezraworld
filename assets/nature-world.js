(function(){
"use strict";
const $=id=>document.getElementById(id), T=window.THREE, KEY="ezraNature.v1", EGGKEY="ezraDinoEggs.v1";
const colors=["#6fab65","#70aa69","#8aaf72"], tools={lens:["🔎","Magnifying glass","Find bugs"],net:["🦋","Rescue net","Gently help small animals"],rod:["🎣","Fishing rod","Catch and release fish"],binos:["🔭","Binoculars","Spot birds and wildlife"]};
const zones=[
 {name:"Discovery Cove",desc:"Find six insects",atlas:"bug-atlas.png",items:[
 ["ladybug","Ladybug","Ladybugs eat tiny plant pests.","What does a ladybug help?",["Plants","Cars"],0,"lens", -7,8,0],
 ["butterfly","Monarch butterfly","Monarch caterpillars eat milkweed.","Which plant feeds its caterpillar?",["Roses","Milkweed"],1,"net",12,1,1],
 ["bee","Honeybee","Honeybees carry pollen between flowers.","What does a bee visit?",["Flowers","Shoes"],0,"lens",4,-6,2],
 ["grasshopper","Grasshopper","Grasshoppers jump with strong back legs.","How does it move?",["Swims","Jumps"],1,"lens",-12,-5,3],
 ["dragonfly","Dragonfly","Dragonflies have four wings.","How many wings?",["Four","Two"],0,"net",19,12,4],
 ["ant","Carpenter ant","Ants work together in groups.","Do ants live alone?",["Yes","No"],1,"lens",-17,16,5]]},
 {name:"Wildlife Haven",desc:"Meet six animals",atlas:"wildlife-atlas.png",items:[
 ["fawn","White-tailed deer","A baby deer is called a fawn.","What is a baby deer called?",["Fawn","Chick"],0,"binos",-7,8,0],
 ["rabbit","Rabbit","Rabbits have long ears to hear danger.","Which helps a rabbit hear?",["Tail","Ears"],1,"net",12,1,1],
 ["cardinal","Northern cardinal","Cardinals have strong beaks for seeds.","What can a cardinal eat?",["Seeds","Rocks"],0,"binos",4,-6,2],
 ["trout","Rainbow trout","Trout breathe underwater with gills.","What helps a fish breathe?",["Feathers","Gills"],1,"rod",19,12,3],
 ["duck","Duckling","Ducklings have webbed feet for swimming.","What helps ducks swim?",["Webbed feet","Horns"],0,"binos",-12,-5,4],
 ["chick","Chicken chick","Chicks hatch from eggs.","Where does a chick come from?",["A flower","An egg"],1,"net",-17,16,5]]},
 {name:"Dinosaur Sanctuary",desc:"Meet six ancient reptiles",atlas:"dino-atlas-a.png",items:[
 ["trex","Tyrannosaurus rex","T. rex ate meat and had two small fingers on each hand.","What did T. rex eat?",["Meat","Leaves"],0,"net",-7,8,0],
 ["trike","Triceratops","Triceratops had three horns on its face.","How many horns?",["Two","Three"],1,"net",12,1,1],
 ["stego","Stegosaurus","Stegosaurus had plates along its back.","What was on its back?",["Plates","Wings"],0,"binos",4,-6,2],
 ["brachio","Brachiosaurus","Brachiosaurus used its long neck to reach plants.","What helped it reach leaves?",["Feet","Long neck"],1,"binos",-12,-5,3],
 ["para","Parasaurolophus","Parasaurolophus had a long curved head crest.","Where was its crest?",["Head","Tail"],0,"net",19,12,4],
 ["ankylo","Ankylosaurus","Ankylosaurus had a heavy club on its tail.","Where was its club?",["Head","Tail"],1,"net",-17,16,5]]}
];
zones[2].items.forEach((a,i)=>a[4].push(["Grass","Five","Fur","Wings","Back","Legs"][i]));
const shop=[["party","🎉","Dino party hat",30],["sunny","🌞","Golden explorer skin",45],["ocean","🌊","Ocean explorer skin",45],["backpack","🎒","Berry backpack",25],["bearphones","🎧","Mommy Bear headphones",35]];
function read(k,f){try{const x=JSON.parse(localStorage.getItem(k));return x&&typeof x==="object"?x:f}catch(_){return f}}
let state=read(KEY,{v:1,coins:0,zone:0,unlocked:0,done:{},seen:{},owned:[],equipped:{},coinsFound:{},eggAwards:{},calmDay:""});
state.v=1;state.coins=Math.max(0,Number(state.coins)||0);state.zone=Math.max(0,Math.min(2,Number(state.zone)||0));state.unlocked=Math.max(state.zone,Math.min(2,Number(state.unlocked)||0));for(const k of ["done","seen","equipped","coinsFound","eggAwards"])if(!state[k]||typeof state[k]!=="object")state[k]={};if(!Array.isArray(state.owned))state.owned=[];
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(_){}}
function award(n){state.coins+=n;save();refresh()}
function count(z=state.zone){return zones[z].items.filter(a=>state.done[a[0]]).length}
function refresh(){ $("balance").textContent=state.coins;$("islandName").textContent=zones[state.zone].name;$("islandProgress").textContent=count()+" of 6 discoveries";$("islandMeter").style.width=count()/6*100+"%"; }
let selected="lens",current="";let activeModal=false;
let firstPerson=true;try{firstPerson=localStorage.getItem("ezraNature.view")!=="third"}catch(_){}
let finger=null,fpTool=null,modalVoice=null,welcomed=false,forceCam=true;
const voice=()=>window.EzraVoice;
function speak(id){if(voice())voice().play(id)}
function silence(){if(voice())voice().stop()}
function hear(id){modalVoice=id;const b=$("hearModal");b.hidden=!id;if(id)speak(id);}
function stopWalking(){finger=null;target=null;arrive=null;if(ring)ring.visible=false;const hint=$("dragHint");if(hint)hint.hidden=true;}
function viewButton(){const b=$("cameraToggle");b.textContent=firstPerson?"👁 First person":"🦕 Third person";b.setAttribute("aria-pressed",String(firstPerson));b.setAttribute("aria-label",firstPerson?"Switch to third-person view":"Switch to first-person view");}
function setView(v){firstPerson=!!v;try{localStorage.setItem("ezraNature.view",firstPerson?"first":"third")}catch(_){}stopWalking();forceCam=true;viewButton();note("Slide your finger to walk. Lift to stop.");}
$("cameraToggle").onclick=()=>setView(!firstPerson);
$("hearModal").onclick=()=>{if(modalVoice&&voice())voice().replay(modalVoice)};

function note(s){$("note").textContent=s}
function open(title,html,clip=null){activeModal=true;stopWalking();silence();$("modalTitle").textContent=title;$("modalBody").innerHTML=html;$("overlay").hidden=false;hear(clip);}
function close(){activeModal=false;silence();modalVoice=null;$("overlay").hidden=true;}
$("closeModal").onclick=close;$("overlay").addEventListener("click",e=>{if(e.target===$("overlay"))close()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
function photo(atlas,i,cls="fact-photo"){return '<div class="'+cls+'" style="background-image:url(assets/'+atlas+');background-position:'+((i%3)*50)+'% '+(i>=3?100:0)+'%"></div>';}
function chooseTool(id){selected=id;$("held").hidden=false;$("held").textContent=tools[id][0];$("actionIcon").textContent=tools[id][0];$("actionText").textContent="Find next";updateTool();note(tools[id][2]+". Tap a nearby animal.");close();}
function showTools(){open("Explorer backpack","<div class='grid'>"+Object.entries(tools).map(([id,a])=>'<button class="tile" data-tool="'+id+'"><span class="symbol">'+a[0]+'</span><span><strong>'+a[1]+'</strong><small>'+a[2]+'</small></span></button>').join("")+"</div>");document.querySelectorAll("[data-tool]").forEach(b=>b.onclick=()=>chooseTool(b.dataset.tool));}
function collectEgg(zone){let e=read(EGGKEY,{v:1,eggs:0,found:0,hatched:0,snacks:5,stars:0,bonus:0,active:"chomper",order:["chomper"],have:{chomper:{h:80,p:80,j:80,at:Date.now()}}});e.eggs=(Number(e.eggs)||0)+1;e.found=(Number(e.found)||0)+1;try{localStorage.setItem(EGGKEY,JSON.stringify(e))}catch(_){}if(zone!==null)state.eggAwards[zone]=true;save();}
function encounter(i,inspected=false){const z=zones[state.zone],a=z.items[i];if(!a)return;
 if(!inspected&&!state.done[a[0]]){const verb={lens:"Look closer",net:"Gently rescue",rod:"Cast your fishing line",binos:"Look through binoculars"}[a[6]];open("Wildlife discovery",photo(z.atlas,a[9])+'<p>'+({lens:"Use your magnifying glass to investigate this little creature.",net:"Use your rescue net to help this animal, then let it go safely.",rod:"Cast your line, then reel in the fish gently.",binos:"Use binoculars to watch this creature from a safe distance."}[a[6]])+'</p><button id="inspectAnimal" class="wide">'+verb+'</button>',({lens:'g1',net:'g2',rod:'g3',binos:'g4'})[a[6]]);$("inspectAnimal").onclick=()=>{if(a[6]==="rod"){$("inspectAnimal").textContent="Reel in & release";$("inspectAnimal").onclick=()=>encounter(i,true);}else encounter(i,true);};return;}
 state.seen[a[0]]=true;save();const learned=!!state.done[a[0]],verb=a[6]==="rod"?"Catch and release":a[6]==="net"?"Help and release":"Look closer";
 open(a[1],photo(z.atlas,a[9])+'<h3 class="fact-title">'+a[1]+'</h3><p>'+a[2]+'</p>'+(learned?'<div class="notice">✓ In your journal · practice again</div>':'')+'<p><b>'+a[3]+'</b></p><div class="choices">'+a[4].map((v,j)=>'<button class="choice" data-choice="'+j+'">'+v+'</button>').join("")+'</div><div class="notice" id="feedback" role="status"></div>','z'+state.zone+'-'+i);
 document.querySelectorAll("[data-choice]").forEach(b=>b.onclick=()=>{if(+b.dataset.choice!==a[5]){b.classList.add("try");$("feedback").textContent="Try another answer.";speak("g6");return;}if(state.done[a[0]]){b.classList.add("correct");document.querySelectorAll("[data-choice]").forEach(x=>x.disabled=true);$("feedback").textContent="Great remembering!";speak("g5");let c=document.createElement("button");c.className="wide";c.textContent="Keep exploring";$("modalBody").append(c);c.onclick=close;return;}state.done[a[0]]=true;let marker=markers[i];if(marker){marker.b.textContent="✓";marker.b.classList.add("done");}award(10);if(count()===6){if(!state.eggAwards[state.zone]){collectEgg(state.zone);award(25);}state.unlocked=Math.max(state.unlocked,Math.min(2,state.zone+1));save();}b.classList.add("correct");document.querySelectorAll("[data-choice]").forEach(x=>x.disabled=true);$("feedback").textContent="You learned it! +10 coins";speak("g5");let c=document.createElement("button");c.className="wide";c.textContent=count()===6?"Island complete!":"Keep exploring";$("modalBody").append(c);c.onclick=()=>{close();if(count()===6)complete();else note("New discovery saved!");};});}
function complete(){const z=state.zone;if(count(z)!==6)return;let fresh=!state.eggAwards[z];if(fresh){collectEgg(z);award(25);}if(z<2){state.unlocked=Math.max(state.unlocked,z+1);save();}open("Island complete!",'<p>Six discoveries in your journal. '+(fresh?'You earned a dinosaur egg and 25 bonus coins.':'Your dinosaur egg and bonus coins are saved.')+'</p>'+(z<2?'<button id="nextIsland" class="wide">Sail to '+zones[z+1].name+'</button>':'<p>You completed all three islands!</p>')+'<a class="wide secondary" href="ezra-pet-dino.html">Visit the hatchery</a><button class="wide secondary" id="stay">Keep exploring</button>','g7');$("stay").onclick=close;if($("nextIsland"))$("nextIsland").onclick=()=>switchZone(z+1);}
function showJournal(){const z=zones[state.zone];open("Field journal",'<p>'+count()+' of 6 learned. Discover them in the island.</p><div class="grid">'+z.items.map((a,i)=>'<button class="journal-item '+(state.seen[a[0]]?'found':'')+'" data-j="'+i+'">'+photo(z.atlas,a[9],"journal-photo")+'<span><b>'+(state.seen[a[0]]?a[1]:"Mystery discovery")+'</b><small>'+(state.done[a[0]]?'✓ Learned':state.seen[a[0]]?'Try again':'Find on island')+'</small></span></button>').join("")+'</div>'+(count()===6?'<button id="islandComplete" class="wide">Island complete</button>':''));document.querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>{let i=+b.dataset.j;if(state.seen[z.items[i][0]])encounter(i);else{close();goToItem(i);}});if($("islandComplete"))$("islandComplete").onclick=complete;}
function showMap(){open("Island map",zones.map((z,i)=>'<button class="level-button" data-zone="'+i+'" '+(i>state.unlocked?"disabled":"")+'><span><b>'+z.name+'</b><small>'+z.desc+' · '+count(i)+'/6</small></span><strong>'+(i>state.unlocked?"🔒 Locked":i===state.zone?"You are here":"Visit")+'</strong></button>').join("")+'<p>Learn all six discoveries to open the next island.</p>');document.querySelectorAll("[data-zone]").forEach(b=>b.onclick=()=>switchZone(+b.dataset.zone));}
function showShop(){open("Explorer shop",'<div class="card-wallet"><b>EZRAWORLD · PRETEND DEBIT</b><div class="chip"></div><strong>'+state.coins+' coins</strong><small>Game coins only · no real money</small></div>'+shop.map(([id,em,name,price])=>'<div class="shoprow"><span>'+em+'</span><div><b>'+name+'</b><small style="display:block;color:#527262">'+(state.owned.includes(id)?"Owned":price+" coins")+'</small></div><button data-buy="'+id+'" '+(!state.owned.includes(id)&&state.coins<price?'disabled':'')+'>'+(state.owned.includes(id)?"Equip":"Buy")+'</button></div>').join("")+'<div class="shoprow"><span>🥚</span><div><b>Choose a dinosaur egg</b><small>40 coins</small></div><button id="buyEgg" '+(state.coins<40?'disabled':'')+'>Buy</button></div><p>Earn coins by exploring and answering questions.</p>');$("buyEgg").onclick=()=>{if(state.coins<40)return;state.coins-=40;collectEgg(null);refresh();showShop();};document.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{let v=shop.find(x=>x[0]===b.dataset.buy);if(!v)return;if(!state.owned.includes(v[0])){if(state.coins<v[3])return;state.coins-=v[3];state.owned.push(v[0]);}if(["sunny","ocean"].includes(v[0]))state.equipped.skin=v[0];else state.equipped[v[0]]=true;save();refresh();applyOutfit();showShop();});}
$("tools").onclick=showTools;$("journal").onclick=showJournal;$("map").onclick=showMap;$("bank").onclick=showShop;
let renderer,scene,camera,ground,world,avatar,bodyGroup,feet=[],heldObject,hat,backpack,skinMats=[],target=null,arrive=null,ride=null,player={x:0,z:19,y:0},yaw=0,distance=15,clock=0,last=performance.now(),bugs=[],coinObjs=[],markers=[],terrainGeo,ring,sky,walkPhase=0;
const V=(x,y,z)=>new T.Vector3(x,y,z), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const rad=49;
function h(x,z){const r=Math.hypot(x,z);let edge=clamp((rad-r)/9,0,1);let top=.58+.22*Math.sin(x*.19)+.18*Math.cos(z*.21)+9*Math.exp(-((x+20)**2+(z+21)**2)/150)+3.2*Math.exp(-((x-23)**2+(z+16)**2)/230);return edge*top-(1-edge)*1.6;}
const pathPts=[[0,22],[0,9],[-7,8],[-12,-5],[-19,-12],[-20,-21],[4,-6],[12,1],[19,12],[-17,16]];
function distSeg(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)}
const pathEdges=[[0,1],[1,2],[2,3],[3,4],[4,5],[1,6],[6,7],[7,8],[2,9],[9,0]];
function pathDist(x,z){return Math.min(...pathEdges.map(e=>distSeg(x,z,pathPts[e[0]],pathPts[e[1]])))}
const materialCache=new Map();function mat(c,em){let k=c+":"+!!em;if(!materialCache.has(k))materialCache.set(k,em?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}));return materialCache.get(k)}
let sphereGeo,cylGeo,coneGeo,boxGeo;
function mesh(geo,m,g,x=0,y=0,z=0,sx=1,sy=1,sz=1){let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o}
function ell(g,c,x,y,z,sx,sy,sz){return mesh(sphereGeo,mat(c),g,x,y,z,sx,sy,sz)}
function segment(g,a,b,r,c){const p=V(...a),q=V(...b),d=q.clone().sub(p),m=mesh(cylGeo,mat(c),g,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,r,d.length(),r);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}
function circle(g,x,y,z,r,c){return mesh(cylGeo,mat(c),g,x,y,z,r,.06,r)}
function mkTerrain(){const g=new T.BufferGeometry(),ps=[],cols=[],ns=[],ix=[],n=100,size=104;let grass=new T.Color(colors[state.zone]),sand=new T.Color("#e2c894"),trail=new T.Color("#c8b58a"),rock=new T.Color("#8e9b85");for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){let x=(i/n-.5)*size,z=(j/n-.5)*size,y=h(x,z);ps.push(x,y,z);let dx=(h(x+.08,z)-h(x-.08,z))/.16,dz=(h(x,z+.08)-h(x,z-.08))/.16,nm=V(-dx,1,-dz).normalize();ns.push(nm.x,nm.y,nm.z);let c=grass.clone();let r=Math.hypot(x,z);if(r>40)c.lerp(sand,clamp((r-40)/7,0,1));let p=pathDist(x,z);c.lerp(trail,clamp((1.9-p)/.8,0,1)*.85);if(y>5)c.lerp(rock,clamp((y-5)/10,0,.38));c.multiplyScalar(.94+.09*Math.sin(x*.6+z*.2)*Math.sin(z*.45));cols.push(c.r,c.g,c.b);}
for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;ix.push(a,c,b,b,c,d);}g.setAttribute("position",new T.Float32BufferAttribute(ps,3));g.setAttribute("normal",new T.Float32BufferAttribute(ns,3));g.setAttribute("color",new T.Float32BufferAttribute(cols,3));g.setIndex(ix);ground=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));world.add(ground);terrainGeo=g;
}
function rng(seed){let s=seed;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function tree(x,z,scale,r){let g=new T.Group();g.position.set(x,h(x,z),z);world.add(g);let b=4*scale,l=scale;
 segment(g,[0,0,0],[.15*l,b*.65,0],.24*l,"#795b42");segment(g,[.15*l,b*.6,0],[.48*l,b,0],.15*l,"#795b42");for(let k=0;k<4;k++){let a=k*Math.PI*.5+r()*0.7,xx=Math.cos(a)*.8*l,zz=Math.sin(a)*.8*l;segment(g,[.18*l,b*.6,0],[xx,b*.87,zz],.10*l,"#816146");ell(g,["#4c8952","#5e9b57","#78aa61","#5a995b"][k],xx,b*.91+r()*.4,zz,1.4*l,1.05*l,1.4*l);}ell(g,"#6ba35c",.45*l,b*1.07,0,1.42*l,1.17*l,1.4*l);}
function palm(x,z,s){let g=new T.Group();g.position.set(x,h(x,z),z);world.add(g);let a=[0,0,0];for(let i=1;i<=5;i++){let b=[.9*s*(i/5)**2,i*s*.75,.35*s*i/5];segment(g,a,b,(.19-.013*i)*s,"#926e4d");a=b;}for(let i=0;i<7;i++){let q=i*Math.PI*2/7,xx=Math.cos(q),zz=Math.sin(q);let f=ell(g,i%2?"#367b55":"#589b62",a[0]+xx*s*.85,a[1]-.1*s,a[2]+zz*s*.85,1.35*s,.105*s,.31*s);f.rotation.y=-q;f.rotation.z=-.2;}}
function foliage(){const r=rng(945+state.zone*25);for(let i=0;i<76;i++){let x=(r()-.5)*88,z=(r()-.5)*88;if(Math.hypot(x,z)>44||Math.hypot(x,z-19)<5||pathDist(x,z)<3||zones[state.zone].items.some(a=>Math.hypot(x-a[7],z-a[8])<2.5)||Math.hypot(x+20,z+21)<4)continue;(Math.hypot(x,z)>35?palm:tree)(x,z,.65+r()*.65,r);}
 for(let i=0;i<105;i++){let x=(r()-.5)*88,z=(r()-.5)*88;if(Math.hypot(x,z)>43||pathDist(x,z)<1.7||Math.hypot(x,z-19)<3)continue;let y=h(x,z),s=.16+r()*.38;ell(world,["#91ac67","#789f66","#5d935e","#a8bd78"][i%4],x,y+s*.5,z,s*1.4,s*.7,s);if(i%5===0){let c=["#e9c77f","#dca1a1","#e8d9b3"][i%3];for(let k=0;k<3;k++)ell(world,c,x+(k-1)*.15,y+s*.9+.1,z,.13,.09,.13);}}
 for(let i=0;i<20;i++){let a=r()*Math.PI*2,rr=40+r()*6,x=Math.cos(a)*rr,z=Math.sin(a)*rr;ell(world,"#8b9788",x,h(x,z)+.13,z,.5+r(),.32+r()*.5,.6+r());}
}
function water(){let n=50,ps=[],c=[],ix=[],norm=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){let x=(i/n-.5)*235,z=(j/n-.5)*235;ps.push(x,-.34,z);let rr=Math.hypot(x,z);let co=new T.Color("#398fa6");co.lerp(new T.Color("#7ddabf"),clamp((62-rr)/17,0,1));co.multiplyScalar(.97+.03*Math.sin(x*.5+z*.3));c.push(co.r,co.g,co.b);norm.push(0,1,0);}for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;ix.push(a,c,b,b,c,d);}let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(ps,3));g.setAttribute("normal",new T.Float32BufferAttribute(norm,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setIndex(ix);world.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true})));for(let i=0;i<45;i++){let a=i*2.39996,r=52+(i%6)*1.5;let o=ell(world,"#b3e4d7",Math.cos(a)*r,-.315,Math.sin(a)*r,.9,.012,.035);o.rotation.y=a;}}
function makePond(){let x=19,z=12,y=h(x,z);circle(world,x,y+.06,z,3.3,"#80c6ba");circle(world,x,y+.09,z,2.7,"#4cabae");for(let i=0;i<9;i++){let a=i/9*Math.PI*2;ell(world,"#8d9c80",x+Math.cos(a)*3.1,y+.13,z+Math.sin(a)*3.1,.4,.2,.33);}}
const zipStart=[-20,-21],zipEnd=[15,19];let zipA,zipB;
function zip(){const a=zipStart,b=zipEnd;zipA=V(a[0],h(...a)+3.1,a[1]);zipB=V(b[0],h(...b)+2.8,b[1]);for(const pt of [a,b]){let y=h(...pt);circle(world,pt[0],y+.05,pt[1],2.2,"#d6b781");segment(world,[pt[0],y,pt[1]],[pt[0],y+3.4,pt[1]],.21,"#8a6242");ell(world,"#f3c879",pt[0],y+3.3,pt[1],.35,.35,.35);}segment(world,zipA.toArray(),zipB.toArray(),.045,"#d6e2d4");}
function dino(g,color="#8eb66b",s=1){let b=new T.Group();g.add(b);b.scale.setScalar(s);let body=ell(b,color,0,.73,0,.44,.55,.68),belly=ell(b,"#d2d4a0",0,.68,-.3,.31,.38,.39);let neck=ell(b,color,0,1.19,-.31,.26,.52,.3);let head=ell(b,color,0,1.58,-.47,.48,.37,.48);ell(b,"#bdd2a1",0,1.46,-.76,.40,.24,.30);for(let j of [-1,1]){ell(b,"#fff8e9",j*.30,1.66,-.68,.13,.15,.11);ell(b,"#203d36",j*.335,1.65,-.75,.077,.092,.07);ell(b,color,j*.37,.8,-.38,.11,.23,.12);ell(b,color,j*.30,.32,.11,.16,.32,.18);ell(b,"#7da45f",j*.30,.13,-.02,.19,.13,.27);}for(let j=0;j<5;j++){let k=1-j/5;ell(b,color,0,.71-.38*j/5,.45+j*.25,.19*k+.04,.21*k+.03,.28);}return b}
function makeAvatar(){avatar=new T.Group();scene.add(avatar);bodyGroup=dino(avatar);skinMats=bodyGroup.children.filter(o=>o.material===mat("#8eb66b"));hat=mesh(coneGeo,mat("#ee9f63"),bodyGroup,0,2.02,-.43,.25,.63,.25);ell(bodyGroup,"#f6dfa1",0,2.34,-.43,.10,.10,.10).visible=false;backpack=ell(bodyGroup,"#d27c9a",0,.94,.5,.36,.39,.21);heldObject=new T.Group();bodyGroup.add(heldObject);heldObject.position.set(.43,.98,-.32);applyOutfit();updateTool();}
function applyOutfit(){if(!avatar)return;let c=state.equipped.skin==="sunny"?"#d5ae63":state.equipped.skin==="ocean"?"#64aeb9":"#8eb66b";skinMats.forEach(o=>o.material=mat(c));hat.visible=!!state.equipped.party;backpack.visible=!!state.equipped.backpack;syncFirstTool();}
function syncFirstTool(){
 if(!camera||!heldObject)return;
 if(fpTool)camera.remove(fpTool);
 fpTool=new T.Group();camera.add(fpTool);
 const prop=heldObject.clone(true);prop.position.set(0,0,0);fpTool.add(prop);
 const arm=ell(fpTool,state.equipped.skin==="sunny"?"#d5ae63":state.equipped.skin==="ocean"?"#64aeb9":"#8eb66b",-.02,-.20,.04,.115,.27,.12);arm.rotation.z=-.24;
 fpTool.position.set(.43,-.42,-.92);fpTool.scale.setScalar(.94);fpTool.rotation.set(-.13,-.15,-.18);fpTool.visible=firstPerson;
}
function updateTool(){if(!heldObject)return;while(heldObject.children.length)heldObject.remove(heldObject.children[0]);const g=heldObject;if(selected==="rod"){segment(g,[0,0,0],[.50,.75,-.3],.038,"#986d4c");segment(g,[.50,.75,-.3],[.56,.08,-.35],.008,"#fcf2ce");}else if(selected==="binos"){for(const j of [-1,1]){let m=mesh(cylGeo,mat("#294943"),g,j*.1,.1,-.12,.11,.26,.11);m.rotation.x=Math.PI/2;}}else{segment(g,[0,0,0],[.14,.22,-.35],.045,"#9b7950");let center=[.15,.3,-.42],n=selected==="net"?14:12,rr=selected==="net"?.24:.15;for(let i=0;i<n;i++){let a=i/n*6.283,b=(i+1)/n*6.283;segment(g,[center[0]+rr*Math.cos(a),center[1]+rr*Math.sin(a),center[2]],[center[0]+rr*Math.cos(b),center[1]+rr*Math.sin(b),center[2]],.025,"#f2d49a");}if(selected==="net"){for(let i=0;i<8;i++){let a=i/8*6.283;segment(g,[center[0]+rr*Math.cos(a),center[1]+rr*Math.sin(a),center[2]],[center[0],center[1],center[2]+.22],.008,"#e9e1ca");}}}syncFirstTool();}
function insect(g,id){const dark="#363c36";if(id==="ladybug"){ell(g,"#d4583f",0,.28,0,.32,.23,.4);ell(g,dark,0,.23,-.33,.19,.15,.18);for(let i=0;i<6;i++)ell(g,dark,(i%2?1:-1)*.16,.45-Math.floor(i/2)*.016,-.10+Math.floor(i/2)*.16,.058,.035,.058);}else if(id==="ant"){for(let i=0;i<3;i++)ell(g,"#40352b",0,.25,(i-1)*.26,.15+(i===2?.07:0),.17,.22);}else if(id==="grasshopper"){ell(g,"#87a942",0,.3,0,.18,.20,.56);ell(g,"#9cbd53",0,.38,-.42,.18,.19,.21);for(let i of[-1,1]){segment(g,[i*.1,.35,.2],[i*.36,.54,.33],.055,"#63863f");segment(g,[i*.36,.54,.33],[i*.42,.03,.52],.05,"#63863f");}}else{ell(g,id==="bee"?"#dbab47":id==="dragonfly"?"#4c99ac":"#343e35",0,.3,0,.16,.16,id==="dragonfly"?.57:.36);if(id==="bee")for(let j=0;j<2;j++)ell(g,"#544335",0,.3,.11-j*.2,.165,.16,.07);for(let j of[-1,1])for(let k=0;k<2;k++){let w=ell(g,id==="butterfly"?"#e9a44d":"#c9e7dc",j*(k?.31:.37),.35,(k?.20:-.13),id==="butterfly"?.36:.39,.045,k?.23:.30);w.rotation.z=j*.23;}}
 for(let j of[-1,1])for(let k=0;k<3;k++)segment(g,[j*.10,.25,(k-1)*.2],[j*.29,.06,(k-1)*.26],.017,dark);}
function creature(g,id){if(state.zone===0)insect(g,id);else if(state.zone===2){dino(g,["#91bc70","#82b7c5","#d8aa72","#bdc782","#bf97b3","#869575"][zones[2].items.findIndex(a=>a[0]===id)],.6);}else if(id==="trout"){ell(g,"#83babe",0,.24,0,.17,.24,.59);ell(g,"#d5aeb0",0,.22,.05,.19,.085,.44);let tail=ell(g,"#709f9f",0,.24,.64,.19,.26,.1);tail.rotation.y=.15;}else{let c=({fawn:"#c49a73",rabbit:"#e4dccc",cardinal:"#c65d4c",duck:"#e7cc78",chick:"#f0d28c"})[id];ell(g,c,0,.46,0,.31,.42,.49);ell(g,c,0,.77,-.28,.27,.28,.27);if(id==="rabbit"){for(let j of[-1,1]){let e=ell(g,c,j*.12,1.02,-.27,.086,.28,.085);e.rotation.z=j*.19;}}else if(id==="fawn"){for(let j of[-1,1]){ell(g,c,j*.21,.91,-.25,.14,.18,.1);segment(g,[j*.2,.4,.24],[j*.2,0,.24],.09,c);segment(g,[j*.2,.4,-.21],[j*.2,0,-.21],.09,c);}for(let i=0;i<4;i++)ell(g,"#fff5e0",.25,.6,-.18+i*.12,.05,.05,.05);}else{ell(g,"#dda569",0,.73,-.55,.13,.10,.18);for(let j of[-1,1])ell(g,c,j*.27,.46,.03,.14,.23,.32);}for(let j of[-1,1])ell(g,"#2a3b33",j*.17,.82,-.43,.06,.07,.05);}}
function marker(label,x,z,y,fn,kind){let b=document.createElement("button");b.className="world-marker "+(kind||"");b.textContent=label;b.onclick=fn;$("markers").append(b);let m={b,x,z,y,kind};markers.push(m);return m}
function go(x,z,fn){if(ride||activeModal)return;const r=Math.hypot(x,z);if(r>43){x*=43/r;z*=43/r;}target={x,z};arrive=fn||null;note("Walking…");ring.position.set(x,h(x,z)+.05,z);ring.visible=true;}
function goToItem(i){const a=zones[state.zone].items[i];const needs=a[6];if(selected!==needs){chooseTool(needs);}let dx=player.x-a[7],dz=player.z-a[8],len=Math.hypot(dx,dz)||1;go(a[7]+dx/len*.95,a[8]+dz/len*.95,()=>{note("Look! "+a[1]);encounter(i);});}
function markersAndThings(){bugs=[];coinObjs=[];markers=[];$("markers").replaceChildren();zones[state.zone].items.forEach((a,i)=>{let g=new T.Group();g.position.set(a[7],h(a[7],a[8])+.08,a[8]);world.add(g);creature(g,a[0]);bugs.push({g,a,i,base:g.position.y});marker(state.done[a[0]]?"✓":tools[a[6]][0],a[7],a[8],g.position.y+.95,()=>goToItem(i),"bug" +(state.done[a[0]]?" done":""));});
marker("🪢 Zip line",zipStart[0],zipStart[1],h(...zipStart)+3.6,()=>go(zipStart[0],zipStart[1],startRide));
marker("🥚 Egg nest",0,-12,h(0,-12)+1.1,()=>go(0,-12,()=>{open("Egg nest",'<p>Complete the six discoveries to earn an egg for your hatchery.</p><button id="eJournal" class="wide">Field journal</button><a class="wide secondary" href="ezra-pet-dino.html">Go to pets</a>');$("eJournal").onclick=showJournal;}));let egg=ell(world,"#e5d4ab",0,h(0,-12)+.5,-12,.38,.51,.38);circle(world,0,h(0,-12)+.06,-12,1.05,"#ae976a");
const coinPos=[[-2,14],[1,9],[-5,1],[-9,-10],[-15,-15],[-20,-20],[10,4],[13,10],[15,18],[6,18],[-14,18],[-18,10]];coinPos.forEach(([x,z],i)=>{let key=state.zone+":"+i;if(state.coinsFound[key])return;let g=new T.Group();g.position.set(x,h(x,z)+.8,z);let co=mesh(cylGeo,mat("#efbd62"),g,0,0,0,.28,.08,.28);co.rotation.x=Math.PI/2;let inner=mesh(cylGeo,mat("#ffe9a9"),g,0,0,.05,.20,.03,.20);inner.rotation.x=Math.PI/2;world.add(g);coinObjs.push({g,key,x,z,base:g.position.y});});}
function buildWorld(){if(world){scene.remove(world);world.traverse(o=>{if(o.geometry&&![sphereGeo,boxGeo,cylGeo,coneGeo].includes(o.geometry))o.geometry.dispose()});}world=new T.Group();scene.add(world);water();mkTerrain();foliage();makePond();zip();markersAndThings();ring=new T.Group();let rr=.55;for(let i=0;i<12;i++){let a=i/12*6.283,b=(i+1)/12*6.283;segment(ring,[rr*Math.cos(a),0,rr*Math.sin(a)],[rr*Math.cos(b),0,rr*Math.sin(b)],.032,"#f8e6b4");}world.add(ring);ring.visible=false;}
function startRide(){if(ride)return;target=null;arrive=null;ring.visible=false;ride={t:0};note("Zip line ride!");}
function switchZone(i){if(i>state.unlocked||i<0||i>=zones.length)return;state.zone=i;save();close();ride=null;target=null;arrive=null;player.x=0;player.z=19;player.y=h(0,19);yaw=0;forceCam=true;buildWorld();refresh();note("Welcome to "+zones[i].name+"!");}
function action(){if(activeModal||ride)return;let list=zones[state.zone].items.map((a,i)=>({i,d:Math.hypot(player.x-a[7],player.z-a[8]),a})).sort((a,b)=>a.d-b.d);let next=list.find(x=>!state.done[x.a[0]]);if(!next){complete();return;}goToItem(next.i);}
$("action").onclick=action;
const keys={};window.addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyA","KeyS","KeyD"].includes(e.code)){e.preventDefault();keys[e.code]=true;}});window.addEventListener("keyup",e=>keys[e.code]=false);window.addEventListener("blur",()=>Object.keys(keys).forEach(k=>keys[k]=false));
function tapGround(px,py){let ndc=V(px/innerWidth*2-1,-py/innerHeight*2+1,.5).unproject(camera),o=camera.position.clone(),d=ndc.sub(o).normalize();let prev=null;for(let t=0;t<120;t+=.35){let q=o.clone().addScaledVector(d,t),hh=h(q.x,q.z);if(q.y<=hh&&prev){if(Math.hypot(q.x,q.z)<45){let dx=q.x-player.x,dz=q.z-player.z,len=Math.hypot(dx,dz);if(firstPerson&&len>17){dx*=17/len;dz*=17/len;}go(player.x+dx,player.z+dz);}return;}prev=q;}note("Tap the island ground.");}
function input(){
 const el=$("world"),hint=$("dragHint");
 el.addEventListener("pointerdown",e=>{
  if(activeModal||ride||finger)return;
  if(e.pointerType==="mouse"&&e.button!==0)return;
  // Each new contact takes over automatic movement immediately.
  stopWalking();finger={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,drag:false};
  try{el.setPointerCapture(e.pointerId)}catch(_){}
  if(!welcomed){welcomed=true;speak("g0");}
 });
 el.addEventListener("pointermove",e=>{
  if(!finger||e.pointerId!==finger.id)return;
  finger.dx=e.clientX-finger.x;finger.dy=e.clientY-finger.y;
  if(Math.hypot(finger.dx,finger.dy)>7){finger.drag=true;target=null;arrive=null;ring.visible=false;hint.hidden=false;hint.style.left=clamp(e.clientX,23,innerWidth-23)+"px";hint.style.top=clamp(e.clientY,23,innerHeight-23)+"px";}
 });
 el.addEventListener("pointerup",e=>{
  if(!finger||finger.id!==e.pointerId)return;
  let tap=!finger.drag;stopWalking();if(tap)tapGround(e.clientX,e.clientY);else note("Slide your finger to walk. Tap an animal to learn.");
 });
 for(const event of ["pointercancel","lostpointercapture"])el.addEventListener(event,e=>{if(finger&&finger.id===e.pointerId)stopWalking()});
 window.addEventListener("blur",stopWalking);
 document.addEventListener("visibilitychange",()=>{if(document.hidden){stopWalking();silence()}});
 el.addEventListener("wheel",e=>{e.preventDefault();if(!firstPerson)distance=clamp(distance+e.deltaY*.01,10,22);},{passive:false});
}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.046,Math.max(0,(now-last)/1000));last=now;clock+=dt;let moving=false;if(!activeModal){if(ride){ride.t+=dt/5.8;let t=Math.min(1,ride.t),ease=t*t*(3-2*t);let pos=zipA.clone().lerp(zipB,ease);player.x=pos.x;player.z=pos.z;player.y=pos.y-1.6;if(t>=1){ride=null;player.y=h(player.x,player.z);award(3);note("Great ride! +3 coins");}}else{let fx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),fz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);let dx=0,dz=0,pace=1;
if(finger&&finger.drag){
 let horiz=clamp(finger.dx/50,-1,1),vert=clamp(-finger.dy/50,-1,1),mag=Math.hypot(finger.dx,finger.dy);
 if(mag>7){
  // Up = walk forward; down = back up; slide left/right to curve around.
  yaw-=horiz*dt*1.85;
  let thrust=Math.abs(vert)>.16?vert:Math.abs(horiz)*.48;
  dx=-Math.sin(yaw)*thrust;dz=-Math.cos(yaw)*thrust;
  pace=clamp((mag-7)/28,.32,1);note("Lift your finger to stop.");
 }
}else if(fx||fz){target=null;arrive=null;if(firstPerson){yaw-=fx*dt*1.8;dx=Math.sin(yaw)*fz;dz=Math.cos(yaw)*fz;}else{dx=Math.cos(yaw)*fx+Math.sin(yaw)*fz;dz=-Math.sin(yaw)*fx+Math.cos(yaw)*fz;let l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;}}else if(target){dx=target.x-player.x;dz=target.z-player.z;let l=Math.hypot(dx,dz);if(l<.24){let callback=arrive;target=null;arrive=null;ring.visible=false;note("Tap a discovery or explore.");if(callback)callback();dx=dz=0;}else{dx/=l;dz/=l;if(firstPerson){let aim=Math.atan2(-dx,-dz),diff=Math.atan2(Math.sin(aim-yaw),Math.cos(aim-yaw));yaw+=diff*(1-Math.exp(-dt*5));}}}
if(dx||dz){const speed=4.15*pace,xx=player.x+dx*speed*dt,zz=player.z+dz*speed*dt;if(Math.hypot(xx,zz)<44){player.x=xx;player.z=zz;moving=true;avatar.rotation.y=Math.atan2(-dx,-dz);}}player.y=h(player.x,player.z);}}
walkPhase+=dt*(moving?8:2);avatar.position.set(player.x,player.y,player.z);bodyGroup.position.y=moving?Math.abs(Math.sin(walkPhase))*.07:Math.sin(walkPhase)*.012;bodyGroup.rotation.z=moving?Math.sin(walkPhase)*.035:0;
for(const b of bugs){let flying=["butterfly","bee","dragonfly","cardinal"].includes(b.a[0]);b.g.position.y=b.base+(flying?.45+Math.sin(clock*2+b.i)*.15:Math.sin(clock*1.4+b.i)*.02);b.g.rotation.y=Math.sin(clock*.5+b.i)*.25;}
for(const c of coinObjs){if(!c.g.visible)continue;c.g.rotation.y=clock*1.6;c.g.position.y=c.base+Math.sin(clock*2)*.1;if(!activeModal&&!ride&&Math.hypot(player.x-c.x,player.z-c.z)<.95){c.g.visible=false;state.coinsFound[c.key]=true;award(1);note("+1 coin");}}
avatar.visible=!firstPerson;if(fpTool){fpTool.visible=firstPerson&&!ride;fpTool.position.x=Math.min(.50,.33*camera.aspect+.04);fpTool.position.y=-.42+(moving?Math.sin(walkPhase)*.014:0);}
if(firstPerson){
 let want=V(player.x,player.y+2.1,player.z);
 // Keep the camera directly over the player's feet, smooth only terrain height.
 if(forceCam)camera.position.copy(want);else{camera.position.x=want.x;camera.position.z=want.z;camera.position.y+=(want.y-camera.position.y)*(1-Math.exp(-dt*12));}
 camera.lookAt(camera.position.x-Math.sin(yaw)*10,camera.position.y-1.65,camera.position.z-Math.cos(yaw)*10);
}else{
 let want=V(player.x+Math.sin(yaw)*distance,player.y+distance*.66+2.3,player.z+Math.cos(yaw)*distance);
 if(forceCam)camera.position.copy(want);else camera.position.lerp(want,1-Math.exp(-dt*5));
 camera.lookAt(player.x,player.y+1,player.z-0.7);
}forceCam=false;camera.updateMatrixWorld();
for(const m of markers){let v=V(m.x,m.y,m.z).project(camera),d=Math.hypot(m.x-player.x,m.z-player.z);let visible=v.z>-1&&v.z<1&&Math.abs(v.x)<.96&&Math.abs(v.y)<.83&&d<(m.kind?.startsWith("bug")?40:58);m.b.hidden=!visible;if(visible){m.b.style.left=(v.x*.5+.5)*100+"%";m.b.style.top=(-v.y*.5+.5)*100+"%";}}
renderer.render(scene,camera);}
function init(){renderer=new T.WebGLRenderer({canvas:$("world"),antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.45));renderer.outputColorSpace=T.SRGBColorSpace;scene=new T.Scene();scene.background=new T.Color("#a9d9e6");camera=new T.PerspectiveCamera(62,1,.06,180);scene.add(camera);scene.add(new T.HemisphereLight("#fff5de","#9cbb98",2.2));let sun=new T.DirectionalLight("#fff0cd",2.1);sun.position.set(-20,30,12);scene.add(sun);sphereGeo=new T.SphereGeometry(1,12,9);cylGeo=new T.CylinderGeometry(1,1,1,10);coneGeo=new T.CylinderGeometry(0,1,1,16);boxGeo=new T.BoxGeometry(1,1,1);buildWorld();makeAvatar();player.y=h(0,19);camera.position.set(0,player.y+12,34);input();resize();addEventListener("resize",resize);refresh();chooseTool("lens");viewButton();note("Slide your finger to walk. Lift to stop.");if(new URLSearchParams(location.search).get("passport"))showJournal();if(new URLSearchParams(location.search).get("shop"))showShop();requestAnimationFrame(frame);}
try{init()}catch(e){console.error(e);$("error").hidden=false;}
// Testing/accessibility hooks, no network or account data.
window.EzraNature={get state(){return state},zones,chooseTool,showTools,showShop,showMap,showJournal,goToItem,encounter,switchZone,complete,height:h,setView,get firstPerson(){return firstPerson},get yaw(){return yaw},zip:()=>({start:zipStart,end:zipEnd}),player};
})();
