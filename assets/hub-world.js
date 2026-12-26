/* Real traversable 3D clubhouse; the same bundled Three engine as the islands. */
(()=>{"use strict";
const $=id=>document.getElementById(id), T=window.THREE, root=$("hubWorld"), canvas=$("hubCanvas"), markerHost=$("hubMarkers"), D=window.EzraWorldData, friends=window.EzraFriends, club=window.EzraClubhouse;
const drawer=$("hubDrawer");const note=s=>$("hubHelp").textContent=s;
const matCache=new Map();
let buddyPhones=null;
let renderer,scene,camera,rendering=true,available=false,paused=false,indoor=true,markerList=[],objects=[],framePictures=[],friendSprites=[],textures=[],sailing=false,route=[],arrival=null,finger=null,position={x:0,z:4.45},yaw=.55,pitch=-.08,last=0,time=0,frameId=0,keys={},lastCollection=null,boatGroup=null,voyage=null,waterTex=null,materialMaps=[];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),spawn={x:0,z:4.45};
function openPanel(name){if(sailing)return;paused=true;finger=null;route=[];arrival=null;drawer.hidden=false;club.choosePanel(name,false);drawer.querySelector(".hub-sheet").scrollTop=0}
function closePanel(){drawer.hidden=true;paused=false;friends.stop();refreshFriendArt();window.EzraVoice?.stop();refreshPictures();note(indoor?"Slide your finger to walk. Tap a friend or place.":"Walk to the boat or tap Sail away.");}
window.EzraHub={openPanel,closePanel,sailTo,get position(){return {...position}},get inside(){return indoor},get ready(){return available}};
$("drawerClose").onclick=closePanel;drawer.addEventListener("click",e=>{if(e.target===drawer)closePanel()});
$("hubFriends").onclick=()=>openPanel("friends");$("hubLook").onclick=()=>{route=[];arrival=null;yaw-=Math.PI/2};$("hubHome").onclick=()=>travel(0,4.35,()=>{yaw=.55;note("Welcome home!")});
$("hubSail").onclick=()=>dock();$("continue").onclick=()=>{closePanel();dock()};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!drawer.hidden)closePanel()});
function surface(color,tex=null){let k=color+":"+(tex?tex.uuid:"");if(!matCache.has(k))matCache.set(k,new T.MeshLambertMaterial({color,map:tex||null}));return matCache.get(k);}
function box(x,y,z,w,h,d,color,tex=null,rot=0){let mat=surface(color,tex);let m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.rotation.y=rot;scene.add(m);return m;}
function cylinder(x,y,z,r1,r2,h,color,seg=14){const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,seg),surface(color));o.position.set(x,y,z);scene.add(o);return o;}
function sphere(x,y,z,sx,sy,sz,c){let o=new T.Mesh(new T.SphereGeometry(1,12,9),surface(c));o.scale.set(sx,sy,sz);o.position.set(x,y,z);scene.add(o);return o;}
function plank(x,y,z,w,h,d,c="#a76f48"){return box(x,y,z,w,h,d,c)}
function col(x1,x2,z1,z2){objects.push([x1,x2,z1,z2]);}
function canvasTex(w,h,draw){let c=document.createElement("canvas");c.width=w;c.height=h;let ctx=c.getContext("2d");draw(ctx,w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearFilter;return t;}
function rng(seed){let s=seed;return()=>((s=(1664525*s+1013904223)>>>0)/4294967296)}
function woodTexture(kind){let r=rng(kind===0?319:123);return canvasTex(512,512,(c,w,h)=>{let base=kind===0?["#b98757","#be905c","#ae7848","#c49a69"]:["#d3a77c","#d8b18a","#c99e75","#d6ad86"];for(let i=0;i<8;i++){let y=i*64;c.fillStyle=base[i%4];c.fillRect(0,y,w,64);c.fillStyle="#57351e55";c.fillRect(0,y+62,w,2);c.fillStyle="#f3dbb64a";c.fillRect(0,y+2,w,1);for(let k=0;k<110;k++){let x=r()*w,yy=y+3+r()*57,len=15+r()*120;c.strokeStyle=r()>.45?"#623c2740":"#f8e4bf35";c.lineWidth=.35+r()*1.1;c.beginPath();c.moveTo(x,yy);c.bezierCurveTo(x+len*.25,yy+r()*2-1,x+len*.75,yy+r()*3-1,x+len,yy+r()*2-1);c.stroke();}}});}
function sign(text,x,y,z,w,h,color="#234c3a",rot=0){let t=canvasTex(512,160,(c,W,H)=>{c.fillStyle=color;c.fillRect(0,0,W,H);c.strokeStyle="#e4cc9a";c.lineWidth=8;c.strokeRect(12,12,W-24,H-24);c.fillStyle="#fff2d1";c.font="bold 44px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(text,W/2,H/2,W-44);});return box(x,y,z,w,h,.06,"#ffffff",t,rot);}
function friendTexture(f,phones){return imageTexture(f.image,(c,img)=>{c.drawImage(img,0,0,256,256);if(f.id==="bear"&&phones){c.lineWidth=10;c.strokeStyle="#344e62";c.lineCap="round";c.beginPath();c.moveTo(61,77);c.bezierCurveTo(62,-5,179,-5,199,77);c.stroke();c.fillStyle="#305269";c.fillRect(52,66,17,42);c.fillRect(192,66,17,42);c.fillStyle="#93c7d4";c.fillRect(55,70,11,34);c.fillRect(195,70,11,34);}});}
function refreshFriendArt(){let equipped=!!club.game().equipped.bearphones;if(buddyPhones===equipped)return;buddyPhones=equipped;let f=friendSprites.find(q=>q.id==="bear");if(f){let old=f.o.material.map;f.o.material.map=friendTexture(friends.get("bear"),equipped);f.o.material.needsUpdate=true;old?.dispose();}}
function imageTexture(src,fn){let c=document.createElement("canvas");c.width=c.height=256;let ctx=c.getContext("2d");let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;let img=new Image();img.onload=()=>{ctx.clearRect(0,0,256,256);fn?fn(ctx,img):ctx.drawImage(img,0,0,256,256);tex.needsUpdate=true};img.src=src;return tex;}
function sprite(tex,x,y,z,size=1.7){const o=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));o.position.set(x,y,z);o.scale.set(size,size,1);scene.add(o);return o;}
function mark(id,label,x,y,z,tx,tz,action,wide=false){let b=document.createElement("button");b.className="world-marker"+(wide?" important":"");b.textContent=label;b.hidden=true;b.onclick=()=>{if(available&&!paused){travel(tx,tz,action)}else action()};markerHost.append(b);let obj={id,label,x,y,z,tx,tz,b,action};markerList.push(obj);return obj;}
function adoptMaterialAtlas(maps){
 let img=new Image();img.onload=()=>{for(let i=0;i<maps.length;i++){let t=maps[i],cv=t.image,c=cv.getContext("2d"),w=img.width/2,h=img.height/2;c.clearRect(0,0,cv.width,cv.height);c.drawImage(img,(i%2)*w,Math.floor(i/2)*h,w,h,0,0,cv.width,cv.height);t.needsUpdate=true;}};img.src="assets/clubhouse-materials.png";
}
function textureRepeat(t,x,y){t.wrapS=t.wrapT=1000;t.repeat.set(x,y);return t;}
function lamp(x,y,z,post=false){if(post){cylinder(x,y-1.15,z,.09,.13,2.25,"#574a38");cylinder(x,y-2.19,z,.24,.3,.12,"#655243");}
 box(x,y+.23,z,.45,.1,.45,"#654b30");box(x,y-.23,z,.43,.09,.43,"#59462e");
 let light=new T.Mesh(new T.BoxGeometry(.30,.38,.30),new T.MeshBasicMaterial({color:"#ffe6a1"}));light.position.set(x,y,z);scene.add(light);
 for(let dx of [-.20,.20])for(let dz of [-.20,.20])box(x+dx,y,z+dz,.045,.49,.045,"#624c2d");
 cylinder(x,y+.33,z,0,.32,.20,"#70583c",4);
}
function rock(x,y,z,sx,sy,sz,tex){let o=new T.Mesh(new T.SphereGeometry(1,10,7),surface("#e9e0d0",tex));o.scale.set(sx,sy,sz);o.rotation.set(.2,x*.17,.11);o.position.set(x,y,z);scene.add(o);return o;}
function bush(x,z,s,r){let col=["#527d4c","#608c50","#779c5f","#3d7547"];for(let i=0;i<6;i++){let a=i*2.399,z0=z+Math.sin(a)*s*.68,x0=x+Math.cos(a)*s*.68;sphere(x0,-.75+s*.38,z0,s*(.50+r()*.27),s*(.45+r()*.38),s*(.49+r()*.26),col[i%col.length]);}for(let k=0;k<4;k++){let a=r()*Math.PI*2;sphere(x+Math.cos(a)*s*.72,-.75+s*.8,z+Math.sin(a)*s*.72,.075*s,.075*s,.075*s,["#f3d786","#f1c6ba","#f7f0da"][k%3]);}}
function batchStatic(){
 scene.updateMatrixWorld(true);let groups=new Map();
 for(let o of [...scene.children]){if(!o.isMesh||framePictures.includes(o)||o.material.transparent||!o.geometry.attributes.uv)continue;let b=groups.get(o.material);if(!b){b={items:[],mat:o.material};groups.set(o.material,b);}b.items.push(o);}
 for(let b of groups.values()){if(b.items.length<3)continue;let ps=[],ns=[],uv=[],idx=[];
  for(let o of b.items){let g=o.geometry,pa=g.attributes.position,no=g.attributes.normal,ua=g.attributes.uv,ix=g.index,e=o.matrixWorld.elements,off=ps.length/3;
   let Ax=e[0],Ay=e[1],Az=e[2],Bx=e[4],By=e[5],Bz=e[6],Cx=e[8],Cy=e[9],Cz=e[10],n1=[By*Cz-Bz*Cy,Bz*Cx-Bx*Cz,Bx*Cy-By*Cx],n2=[Cy*Az-Cz*Ay,Cz*Ax-Cx*Az,Cx*Ay-Cy*Ax],n3=[Ay*Bz-Az*By,Az*Bx-Ax*Bz,Ax*By-Ay*Bx];
   for(let j=0;j<pa.count;j++){let x=pa.getX(j),y=pa.getY(j),z=pa.getZ(j);ps.push(Ax*x+Bx*y+Cx*z+e[12],Ay*x+By*y+Cy*z+e[13],Az*x+Bz*y+Cz*z+e[14]);x=no.getX(j);y=no.getY(j);z=no.getZ(j);let nx=n1[0]*x+n2[0]*y+n3[0]*z,ny=n1[1]*x+n2[1]*y+n3[1]*z,nz=n1[2]*x+n2[2]*y+n3[2]*z,L=Math.hypot(nx,ny,nz)||1;ns.push(nx/L,ny/L,nz/L);uv.push(ua.getX(j),ua.getY(j));}
   if(ix)for(let j=0;j<ix.count;j++)idx.push(off+ix.getX(j));else for(let j=0;j<pa.count;j++)idx.push(off+j);
   scene.remove(o);g.dispose();
  }
  let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(ps,3));g.setAttribute("normal",new T.Float32BufferAttribute(ns,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();scene.add(new T.Mesh(g,b.mat));
 }
}
function contactShadow(x,z,w,d){let t=canvasTex(128,128,(c,W,H)=>{let g=c.createRadialGradient(64,64,5,64,64,64);g.addColorStop(0,"rgba(44,32,21,.48)");g.addColorStop(.55,"rgba(44,32,21,.25)");g.addColorStop(1,"rgba(44,32,21,0)");c.fillStyle=g;c.fillRect(0,0,W,H);});let m=new T.Mesh(new T.BoxGeometry(w,.008,d),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.position.set(x,.004,z);scene.add(m);}
function build(){scene=new T.Scene();scene.background=new T.Color("#9ad1db");camera=new T.PerspectiveCamera(66,1,.09,100);
let dome=new T.HemisphereLight("#fff2d4","#a2ab88",2.0);scene.add(dome);let sun=new T.DirectionalLight("#fff1ce",2.15);sun.position.set(6,12,-15);scene.add(sun);
const wood=textureRepeat(woodTexture(0),2.8,2.7),wallWood=textureRepeat(woodTexture(1),1.7,1.3);
 const stone=textureRepeat(canvasTex(512,512,(c,w,h)=>{c.fillStyle="#8d8572";c.fillRect(0,0,w,h);}),2,2);
 waterTex=textureRepeat(canvasTex(512,512,(c,w,h)=>{c.fillStyle="#4b9ca7";c.fillRect(0,0,w,h);let r=rng(160);for(let i=0;i<420;i++){c.strokeStyle=r()>.5?"#77cbd140":"#2d849b35";let x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+11,y-4,x+25,y);c.stroke();}}),12,11);
 materialMaps=[wood,wallWood,stone,waterTex];adoptMaterialAtlas(materialMaps);
box(0,-.26,0,16,.42,11.6,"#ffffff",wood);
for(let i=-7;i<=7;i+=1)plank(i,-.07,0,.023,.022,11.5,"#7a533a");
box(0,-.67,0,16.5,.43,12,"#8f6546");
box(0,-.96,0,24,.23,19,"#d7c69c");box(0,-1.31,-17,85,.25,65,"#ffffff",waterTex);
for(let i=0;i<19;i++){let x=-33+i*3.6;plank(x,-1.16,-19-(i%3)*3,2.7,.016,.08,"#b1e4df");}
for(let x of [-6,6]){box(x,2.1,-5.75,4,4.2,.35,"#f1ece1",wallWood);}
box(0,3.7,-5.75,4.1,1,.35,"#efe0bc",wallWood);
box(-3,2.1,-5.75,2,4.2,.35,"#f1ece1",wallWood);box(3,2.1,-5.75,2,4.2,.35,"#f1ece1",wallWood);
for(let x of [-1.78,1.78]){box(x,1.8,-5.66,.25,3.6,.46,"#79543d");}
box(0,3.34,-5.65,3.7,.29,.45,"#79543d");lamp(-2.24,2.81,-5.36);lamp(2.24,2.81,-5.36);sign("THE DOCK",0,3.75,-5.49,2.6,.62);
for(let x of [-7.85,7.85]){
 box(x,2.16,-4, .28,4.3,3.4,"#f1ece1",wallWood);box(x,2.16,4.15,.28,4.3,3.35,"#f1ece1",wallWood);
 box(x,.48,0,.28,.96,4.6,"#f1ece1",wallWood);box(x,3.63,0,.28,1.4,4.6,"#f1ece1",wallWood);
 // open sea-view window frames, vertical mullions
 for(let z of [-2.3,0,2.3])box(x,2.14,z,.3,2.55,.15,"#835d43");
 for(let y of [1.03,3.2])box(x,y,0,.42,.18,4.8,"#835d43");
 box(x,1.04,0,.6,.2,5,"#e5c396");
}
box(0,2.1,5.75,16,4.2,.3,"#f1ece1",wallWood);
box(0,4.35,0,16.6,.32,12.2,"#e3c7a0",wallWood); // solid roof so the clubhouse really feels indoors
for(let z of [-5.5,-2.6,0,2.6,5.5])box(0,4.1,z,16,.29,.27,"#855c40");
for(let x of [-7.6,7.6])for(let z of [-5.5,5.45])box(x,2.05,z,.36,4.3,.36,"#765139");
// central woven runner
let weave=canvasTex(256,512,(c,w,h)=>{c.fillStyle="#527c70";c.fillRect(0,0,w,h);for(let i=0;i<w;i+=5){c.fillStyle=i%10?"#6e9980":"#426a60";c.fillRect(i,0,1,h);}for(let i=0;i<h;i+=4){c.fillStyle="#b0c6a12d";c.fillRect(0,i,w,1);}c.strokeStyle="#c9ba8a";c.lineWidth=8;c.strokeRect(10,10,w-20,h-20);});box(0,.015,-1.2,2.8,.035,7.2,"#ffffff",weave);for(let x of [-1.32,1.32])box(x,.04,-1.2,.07,.016,7,"#c2d3ab");
// Collection wall with real individual pictures
sign("MY COLLECTION",-4.8,3.43,-5.48,4.5,.68);
for(let row=0;row<2;row++)for(let c=0;c<3;c++){
 let x=-6.38+c*1.58,y=2.79-row*1.32,z=-5.44;
 box(x,y,z,1.39,1.13,.14,"#765035");box(x,y,z+.08,1.24,.99,.07,"#e7d9b9");
 const picture=box(x,y,z+.13,1.08,.84,.026,"#c1c3a2");picture.material=picture.material.clone();framePictures.push(picture);
}
box(-4.85,.23,-5.2,4.85,.46,.76,"#8b6748");
for(let i=0;i<3;i++){box(-6.4+i*1.55,.58,-5.18,1.17,.22,.5,"#c8b490");}
 // a small set of field journals and a compass on the collection bench
 for(let j=0;j<4;j++)box(-6.75+j*.15,.86,-5.11,.13,.43,.33,["#789680","#9c7250","#c6a264","#6e9ba1"][j]);cylinder(-3.1,.72,-5.06,.24,.24,.08,"#b6985c");cylinder(-3.1,.77,-5.06,.19,.19,.02,"#e9e4c9");
// Store counter and shelves, party hat on display
sign("EXPLORER STORE",4.75,3.43,-5.46,4.8,.68);
for(let y of [1.22,2.2,3.0])box(4.8,y,-5.03,4.5,.14,.8,"#8c684b");
for(let i=0;i<6;i++){let x=3.1+(i%3)*1.5,y=1.46+Math.floor(i/3)*.98;box(x,y,-4.98,.53,.53,.38,["#d6a966","#8ab7ad","#e9c7a4","#759d7b","#d5aebd","#b7cdd0"][i]);box(x,y+.03,-4.75,.26,.19,.015,"#f9efcf");}
box(4.8,.58,-3.28,4.3,1.16,1.0,"#b59a72",wood);for(let x of [3.3,4.8,6.3]){box(x,.6,-2.76,1.24,.82,.055,"#aa855d");box(x,.77,-2.71,.25,.035,.052,"#e5c78e");}box(4.8,1.21,-3.28,4.55,.15,1.17,"#e1c798");
sign("COINS",4.9,.64,-2.73,1.9,.5);col(2.45,7.15,-3.98,-2.57);
let cap=new T.Mesh(new T.CylinderGeometry(0,.24,.57,18),new T.MeshLambertMaterial({color:"#e89f61"}));cap.position.set(3.15,1.52,-3.22);scene.add(cap);sphere(3.15,1.83,-3.22,.09,.09,.09,"#f5e9b9");
 box(5.98,1.42,-3.36,.56,.38,.35,"#446354");box(5.98,1.5,-3.16,.34,.13,.02,"#bcdec7");
for(let x of [3.7,4.05]){cylinder(x,1.36,-3.21,.12,.12,.035,"#e6bf55");}
// Stuffy corner: original approved images, cushions and sofa.
box(-4.55,.37,-.8,3.5,.5,2.2,"#789b88");box(-4.55,1.03,-1.79,3.5,1.05,.35,"#6e8f7d");
for(let x of [-6.23,-2.87])box(x,.72,-.8,.30,.69,2.2,"#6b8d76");
col(-6.53,-2.57,-2.06,.46);
box(-4.55,.02,1.0,4.3,.03,2.7,"#d7b98d");for(let i=0;i<4;i++){let f=friends.friends[i],x=-5.87+i*.89,z=-.64,t=friendTexture(f,!!club.game().equipped.bearphones);let o=sprite(t,x,1.44,z,1.48);friendSprites.push({id:f.id,o,x,y:1.44,z});}
sign("MY STUFFY FRIENDS",-4.55,2.45,-1.80,3.8,.59,"#456d58");box(-6.17,1.85,-1.80,.12,.75,.13,"#795d45");box(-2.93,1.85,-1.80,.12,.75,.13,"#795d45");
mark("friends","🧸 Stuffy friends",-4.55,2.45,-.45,-4.5,1.0,()=>openPanel("friends"));
for(let i=0;i<4;i++){let f=friends.friends[i];let x=-5.87+i*.89;mark(f.id,f.name,x,1.52,-.50,-4.5,1.0,()=>{openPanel("friends");friends.hello(f.id);});}
// Hatchery and calm nook: separate interactive stations
let hatch=box(5.88,.45,2.75,3.0,.9,1.5,"#b79570");box(5.88,.97,2.75,3.15,.15,1.6,"#e5c79b");col(4.17,7.5,1.8,3.6);
for(let i=0;i<3;i++){let x=5+i*.84;sphere(x,1.32,2.6,.31,.43,.31,["#e6e0c9","#b5d0b2","#cfbada"][i]);}
sign("HATCHERY",5.77,2.72,5.54,3.3,.65,"#576d46",Math.PI);
let comfy=box(5.2,.25,-.1,2.35,.38,1.3,"#c1c9ae");box(5.9,.62,-.1,.84,.4,1.3,"#a1bba0");col(3.9,6.55,-.85,.67);
sign("CALM COVE",7.63,2.55,-.2,2.9,.64,"#437b81",-Math.PI/2);
mark("hatch","🥚 Hatchery",5.8,1.95,2.45,3.7,2.35,()=>location.href="ezra-pet-dino.html");
mark("calm","💧 Calm Cove",5.5,1.51,-.1,3.45,.1,()=>location.href="ezra-calm-corner.html");
mark("collection","📔 Collection",-4.85,3.05,-5.06,-4.6,-3.75,()=>openPanel("collection"));
mark("store","🪙 Store",4.8,2.02,-3.15,4.3,-1.95,()=>openPanel("store"));
mark("door","🚪 Walk outside",0,2.2,-5.75,0,-8.2,()=>{note("Follow the dock to your boat.");},true);
// dock is a continuous, walkable wooden structure beyond the open doorway.
box(0,-.12,-8.3,3.2,.28,5.6,"#e5c89c",wood);
box(0,-.12,-13.8,3.2,.28,5.7,"#e5c89c",wood);
box(0,-.12,-17.15,7.3,.28,3.7,"#e5c89c",wood);
for(let i=0;i<27;i++){let z=-5.85-i*.44;box(0,.033,z,z<-15.25?7.3:3.2,.016,.025,"#674d37");}
for(let z of [-6.6,-8.8,-11,-13.2,-15.25])for(let x of [-1.57,1.57]){cylinder(x,-.05,z,.11,.13,2.1,"#785b41");sphere(x,.99,z,.13,.07,.13,"#e1c596");}
for(let z of [-6.7,-9.0,-11.2,-13.5])for(let x of [-1.55,1.55])box(x,.62,z,.065,.065,2.1,"#d1b389");
lamp(-1.38,2.1,-11.1,true);lamp(1.38,2.1,-14.5,true);
 // Boat with raised gunwales, passenger benches, motor and a bright sail pennant.
 const boatStart=new Set(scene.children);
let boatX=2.5,boatZ=-19.3;
box(boatX,-.53,boatZ,2.33,.43,3.25,"#2e7980");box(boatX,-.25,boatZ,2.04,.17,3.0,"#c6a775");
for(let x of [boatX-.99,boatX+.99])box(x,-.11,boatZ,.18,.64,3.25,"#fff5df");
box(boatX,-.09,boatZ+1.56,2.13,.61,.18,"#fff5df");box(boatX,-.09,boatZ-1.56,2.13,.61,.18,"#fff5df");
for(let z of [boatZ-1,boatZ+.5])box(boatX,.06,z,1.77,.15,.49,"#9d784f");
cylinder(boatX-.72,1.0,boatZ-.85,.035,.035,2.2,"#e5d5bd");box(boatX-.4,1.78,boatZ-.85,.65,.38,.03,"#d99e57");
boatGroup=new T.Group();for(let o of [...scene.children])if(!boatStart.has(o)){scene.remove(o);boatGroup.add(o);}scene.add(boatGroup);
 sign("SAIL AWAY",0,1.55,-16.35,2.25,.63,"#276565");box(0,.55,-16.35,.14,1.12,.14,"#8f6c49");
mark("boat","🛶 Sail away",2.15,1.38,-18.5,1.8,-17.1,()=>openPanel("islands"),true);
mark("home","🏡 Clubhouse",0,2.7,-5.94,0,4.35,()=>{yaw=.55;note("Welcome home!")});
for(let i=0;i<6;i++){const x=i%2===0?-11.5:11.8,z=-4.5+(i>>1)*4;let h=3.6+(i%3)*.44;cylinder(x,h/2-.8,z,.14,.28,h,"#8e704d");for(let j=0;j<6;j++){let a=j*Math.PI/3;let leaf=sphere(x+Math.cos(a)*1.35,h-.7,z+Math.sin(a)*1.35,1.7,.17,.45,"#548e65");leaf.rotation.y=-a;}sphere(x,h-.47,z,.45,.3,.45,"#659d70");}
// Rocky shore, flowering shrubs and distant islands visible through the doors/windows.
 const r=rng(812);
 for(let side of [-1,1]){
  for(let i=0;i<12;i++){let x=side*(3.0+r()*8.8),z=-7.1-r()*2.7,scale=.45+r()*.72;rock(x,-.77,z,scale*(1.1+r()),scale*.73,scale,stone);if(i%2===0)bush(x,z+.21,.35+r()*.42,r);}
  for(let i=0;i<9;i++){let x=side*(8.8+r()*2.5),z=-4.7+r()*10; if(i%3===0)rock(x,-.7,z,.8,.55,.7,stone);else bush(x,z,.58+r()*.24,r);}
 }
 for(let [x,z,sx,sy,sz] of [[-18,-26,9,3.4,5.5],[13,-30,9,4.5,6],[0,-45,13,4.1,8]]){rock(x,-.85,z,sx,sy,sz,stone);for(let i=0;i<8;i++){let xx=x+(r()-.5)*sx*1.4,zz=z+(r()-.5)*sz;let y=sy*.65; sphere(xx,y,zz,.8+r()*1.6,.46+r()*.8,.9+r()*1.4,"#547f58");}}
 contactShadow(-4.55,-.8,4.5,3.1);contactShadow(4.8,-3.28,5.4,1.9);contactShadow(5.88,2.75,3.9,2.25);contactShadow(5.2,-.1,3.15,2.0);batchStatic();refreshPictures();
 if(window.EzraFoliage)window.EzraFoliage.load(T,ts=>{
  const F=window.EzraFoliage;
  for(let side of [-1,1]){
   F.use(T,ts[0],scene,side*6.2,-.82,-8.15,4.6,5.5);
   F.use(T,ts[0],scene,side*10.5,-.82,-5.3,5.0,6.2);
   for(let i=0;i<5;i++){let x=side*(3.6+i*1.45),z=-8.6+Math.sin(i)*.56;F.use(T,ts[i%2?3:4],scene,x,-.8,z,1.6+i*.12,1.1+i*.08);}
   for(let i=0;i<3;i++){let x=side*9.6,z=-3+i*3.1;F.use(T,ts[i===1?4:3],scene,x,-.8,z,2.15,1.5);}
  }
 });

}
function refreshPictures(){if(!available&&!scene)return;let s=club.game(),entries=D.zones.flatMap(z=>z.items.map(a=>({z,a}))).filter(q=>s.seen[q.a[0]]||s.done[q.a[0]]);let ks=Object.keys({...s.seen,...s.done});entries.sort((a,b)=>ks.indexOf(b.a[0])-ks.indexOf(a.a[0]));let sig=entries.slice(0,6).map(q=>q.a[0]).join();if(sig===lastCollection&&framePictures.length)return;lastCollection=sig;
 framePictures.forEach((m,i)=>{let q=entries[i];if(m.material.map)m.material.map.dispose();if(q){let z=q.z,ix=q.a[9],tex=imageTexture("assets/"+z.atlas,(c,im)=>{let w=im.width/z.cols,h=im.height/z.rows;c.drawImage(im,(ix%z.cols)*w,Math.floor(ix/z.cols)*h,w,h,0,0,256,256);});m.material.map=tex;m.material.color.set("#ffffff");}else{m.material.map=canvasTex(256,256,(c)=>{c.fillStyle="#d7d7ba";c.fillRect(0,0,256,256);c.fillStyle="#80937e";c.font="bold 92px sans-serif";c.textAlign="center";c.fillText("?",128,158);});m.material.color.set("#ffffff");}m.material.needsUpdate=true;});
}
function walkable(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false;
 if(z<=-5.36&&z>=-6.02&&Math.abs(x)>1.36)return false;
 let indoorArea=Math.abs(x)<7.32&&z>-5.37&&z<5.2;
 let dockArea=Math.abs(x)<1.34&&z<=-5.35&&z>-15.45;
 let landing=Math.abs(x)<3.38&&z<=-15.25&&z>-18.63;
 if(!(indoorArea||dockArea||landing))return false;
 if(indoorArea&&objects.some(([a,b,c,d])=>x>a-.27&&x<b+.27&&z>c-.27&&z<d+.27))return false;
 return true;
}
function segmentClear(a,b){let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);for(let t=0;t<=d;t+=.16){if(!walkable(a.x+dx*t/(d||1),a.z+dz*t/(d||1)))return false;}return walkable(b.x,b.z);}
// Grid A* avoids furniture and routes through the open doorway.
function pathTo(x,z){if(!walkable(x,z))return [];let to={x,z};if(segmentClear(position,to))return [to];const step=.5,key=(x,z)=>x+","+z, start=[Math.round(position.x/step),Math.round(position.z/step)],goal=[Math.round(x/step),Math.round(z/step)],adj=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]], h=(a,b)=>Math.hypot(a-goal[0],b-goal[1]);let open=[{x:start[0],z:start[1],g:0,f:h(...start),p:null}],seen=new Map(),visited=0;seen.set(key(...start),0);while(open.length&&visited++<5000){open.sort((a,b)=>a.f-b.f);let a=open.shift();if(a.x===goal[0]&&a.z===goal[1]||Math.hypot(a.x*step-x,a.z*step-z)<.8&&segmentClear({x:a.x*step,z:a.z*step},to)){let path=[to];while(a.p){path.unshift({x:a.x*step,z:a.z*step});a=a.p;}let result=[],prev=position;while(path.length){let i=path.length-1;while(i>0&&!segmentClear(prev,path[i]))i--;let p=path[i];if(!segmentClear(prev,p))return [];result.push(p);prev=p;path.splice(0,i+1);}return result;}for(let [dx,dz] of adj){let nx=a.x+dx,nz=a.z+dz,k=key(nx,nz),g=a.g+Math.hypot(dx,dz);if(!walkable(nx*step,nz*step)||!segmentClear({x:a.x*step,z:a.z*step},{x:nx*step,z:nz*step})||g>=(seen.get(k)??Infinity))continue;seen.set(k,g);open.push({x:nx,z:nz,g,f:g+h(nx,nz),p:a});}}return [];}
function travel(x,z,then){if(!available){then?.();return;}finger=null;route=pathTo(x,z);arrival=then||null;if(route.length){note("Walking there…");}else{arrival=null;if(Math.hypot(position.x-x,position.z-z)<1)then?.();else note("Walk around the furniture, then try again.");}}
function sailTo(i){
 let s=club.game();if(!Number.isInteger(i)||i<0||i>s.unlocked||i>=D.zones.length||sailing)return;
 let dest="ezra-dino-island.html?zone="+i;
 if(!available||matchMedia("(prefers-reduced-motion: reduce)").matches){location.href=dest;return;}
 if(!drawer.hidden)closePanel();
 const launch=()=>{sailing=true;voyage={start:time,dest,name:D.zones[i].name};position.x=2.5;position.z=-19.0;yaw=0;pitch=-.13;root.classList.add("sailing");markerList.forEach(m=>m.b.hidden=true);note("Sailing to "+voyage.name+"…");$("hubLocation").textContent="On your boat";};
 travel(1.8,-17.1,launch);
}
function dock(){if(sailing)return;if(!available){openPanel("islands");return;}if(!drawer.hidden)closePanel();travel(0,-16.8,()=>{note("Tap your boat to choose an island.");yaw=-.35;openPanel("islands")});}
function tap(e){let r=canvas.getBoundingClientRect(),p=V((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1,.5).unproject(camera),o=camera.position.clone(),d=p.sub(o).normalize();if(d.y>=-.015)return;let t=-o.y/d.y;if(t<0||t>45)return;let x=o.x+d.x*t,z=o.z+d.z*t;if(walkable(x,z))travel(x,z);}
function reset(){sailing=false;voyage=null;root.classList.remove("sailing");if(boatGroup)boatGroup.position.z=0;position={...spawn};yaw=.55;pitch=-.06;route=[];arrival=null;finger=null;indoor=true;drawer.hidden=true;paused=false;note("Slide your finger to walk. Left and right turn. Tap a place to walk there.");updateLocation();}
function updateLocation(){let inside=position.z>-5.8;if(inside!==indoor)indoor=inside;$("hubLocation").textContent=inside?"Inside your clubhouse":"Clubhouse dock";$("hubHome").hidden=inside;$("hubSail").textContent=inside?"🛶 Walk to dock":"🛶 Sail away";}
function updateMarkers(){let w=innerWidth,h=innerHeight;
 for(let m of markerList){let d=Math.hypot(m.x-position.x,m.z-position.z);let indoorMark=!["boat","home"].includes(m.id);if((indoorMark&&!indoor&&m.id!=="door")||(!indoorMark&&indoor)||m.id==="door"&&!indoor){m.b.hidden=true;continue;}
 // Individual friend labels appear only up close; the sofa has a single long-range label.
 if(friends.friends.some(f=>f.id===m.id)){m.b.hidden=true;continue;}
 let p=V(m.x,m.y,m.z).project(camera),show=p.z>-1&&p.z<1&&Math.abs(p.x)<.88&&Math.abs(p.y)<.70&&d<16;
 m.b.hidden=!show;if(show){m.b.style.left=(p.x*.5+.5)*w+"px";m.b.style.top=(-p.y*.5+.5)*h+"px";}
 }
}
function move(dx,dz,dt){let nx=position.x+dx*dt,nz=position.z+dz*dt;if(walkable(nx,nz)){position.x=nx;position.z=nz;return;}if(walkable(nx,position.z))position.x=nx;else if(walkable(position.x,nz))position.z=nz;}
function frame(now){frameId=requestAnimationFrame(frame);let dt=Math.min(.045,Math.max(0,(now-last)/1000));last=now;time+=dt;if(sailing&&voyage){let age=time-voyage.start,d=age*4.2;boatGroup.position.z=-d;camera.position.set(2.5,1.13+Math.sin(age*2)*.018,-19.0-d);camera.lookAt(2.5,.10,-29-d);if(age>1.65){if(!voyage.done){voyage.done=true;location.href=voyage.dest;}return;}renderer.render(scene,camera);return;}
 if(waterTex)waterTex.offset.y=Math.sin(time*.13)*.012;
 if(!paused){
 let dx=0,dz=0,speed=3.9;let turn=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),go=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0);
 if(finger?.drag){turn=clamp(finger.dx/50,-1,1);go=clamp(-finger.dy/50,-1,1);yaw-=turn*dt*1.85;dx=-Math.sin(yaw)*go;dz=-Math.cos(yaw)*go;}
 else if(turn||go){yaw-=turn*dt*1.85;dx=-Math.sin(yaw)*go;dz=-Math.cos(yaw)*go;route=[];arrival=null;}
 else if(route.length){let p=route[0],x=p.x-position.x,z=p.z-position.z,d=Math.hypot(x,z);if(d<.13){route.shift();if(!route.length){let f=arrival;arrival=null;f?.();}}else{dx=x/d;dz=z/d;let a=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw));yaw+=clamp(delta,-dt*3.3,dt*3.3);speed=Math.min(speed,d/dt);}}
 if(dx||dz)move(dx*speed,dz*speed,dt);updateLocation();
 camera.position.set(position.x,1.78,position.z);camera.lookAt(position.x-Math.sin(yaw)*10,1.78+pitch*10,position.z-Math.cos(yaw)*10);updateMarkers();
 for(let f of friendSprites)f.o.position.y=f.y+Math.sin(time*1.5+f.x)*.035;
 }
 renderer.render(scene,camera);
}
function resize(){if(!renderer)return;renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
function start(){try{if(!T)throw Error("3D engine missing");renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.outputColorSpace=T.SRGBColorSpace;build();available=true;resize();reset();$("hubFallback").hidden=true;last=performance.now();frame(last);}catch(e){console.warn("Clubhouse 3D fallback",e);available=false;canvas.hidden=true;root.classList.add("fallback");note("3D is unavailable on this device. Choose Friends or Sail away.");$("hubSail").textContent="🛶 Sail away";}}
canvas.addEventListener("pointerdown",e=>{if(paused||sailing||finger||e.button>0)return;route=[];arrival=null;finger={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,drag:false};try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
canvas.addEventListener("pointermove",e=>{if(finger?.id!==e.pointerId)return;finger.dx=e.clientX-finger.x;finger.dy=e.clientY-finger.y;if(Math.hypot(finger.dx,finger.dy)>7)finger.drag=true;});
canvas.addEventListener("pointerup",e=>{if(finger?.id!==e.pointerId)return;let wasTap=!finger.drag;finger=null;if(wasTap)tap(e);});
for(let ev of ["pointercancel","lostpointercapture"])canvas.addEventListener(ev,()=>finger=null);
window.addEventListener("resize",resize);window.addEventListener("blur",()=>{finger=null;keys={}});window.addEventListener("keydown",e=>{if(!paused&&["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyA","KeyS","KeyD"].includes(e.code)){e.preventDefault();keys[e.code]=true;}});window.addEventListener("keyup",e=>keys[e.code]=false);
window.addEventListener("pageshow",e=>{if(e.persisted){if(available)reset();else drawer.hidden=true;club.render();refreshPictures();}});document.addEventListener("visibilitychange",()=>{if(document.hidden){finger=null;keys={};}});
window.EzraHub.test={walkable,pathTo,travel,reset,scene:()=>scene};
start();
})();
