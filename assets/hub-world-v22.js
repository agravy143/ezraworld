/* Real traversable 3D clubhouse; the same bundled Three engine as the islands. */
(()=>{"use strict";
const $=id=>document.getElementById(id), T=window.THREE, root=$("hubWorld"), canvas=$("hubCanvas"), markerHost=$("hubMarkers"), D=window.EzraWorldData, friends=window.EzraFriends, club=window.EzraClubhouse;
const drawer=$("hubDrawer"), roomGuide=$("roomGuide");const note=s=>$("hubHelp").textContent=s;
const F=window.EzraFoundation, matCache=new Map();
let buddyPhones=null,playerShadow=null,hubExplorer=null,hubFirstPerson=false,gesture=null,roomNow="Welcome hall",aquariumFish=[];try{hubFirstPerson=localStorage.getItem("ezraHub.camera.v9")==="first"}catch(_){}
let upgradeGroups={},renderer,scene,camera,rendering=true,available=false,paused=false,indoor=true,markerList=[],objects=[],framePictures=[],friendSprites=[],textures=[],sailing=false,route=[],arrival=null,finger=null,position={x:0,z:3.25},yaw=0,pitch=-.30,lookDrag=null,skyDome=null,last=0,time=0,frameId=0,keys={},lastCollection=undefined,boatGroup=null,voyage=null,waterTex=null,materialMaps=[];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),spawn={x:0,z:1.30};
function openPanel(name){if(sailing)return;roomGuide.hidden=true;paused=true;finger=null;keys={};route=[];arrival=null;drawer.hidden=false;club.choosePanel(name,false);drawer.querySelector(".hub-sheet").scrollTop=0}
function closePanel(){drawer.hidden=true;paused=false;friends.stop();refreshFriendArt();window.EzraVoice?.stop();refreshPictures();refreshUpgrades();note(indoor?"Drag to look. Hold an arrow to walk.":"Tap Islands to sail away.");}
window.EzraHub={openPanel,closePanel,sailTo,get position(){return {...position}},get inside(){return indoor},get ready(){return available},get room(){return roomNow},refreshUpgrades};
$("drawerClose").onclick=closePanel;drawer.addEventListener("click",e=>{if(e.target===drawer)closePanel()});
$("hubFriends").onclick=()=>openPanel("friends");$("hubCamera").onclick=()=>{hubFirstPerson=!hubFirstPerson;try{localStorage.setItem("ezraHub.camera.v9",hubFirstPerson?"first":"third")}catch(_){};cameraLabel();};$("hubHome").onclick=()=>jumpRoom(0,3.25,0,"Welcome hall");
function closeRooms(){roomGuide.hidden=true;paused=false;}
$("hubRooms").onclick=()=>{if(sailing)return;paused=true;finger=null;keys={};route=[];arrival=null;roomGuide.hidden=false;};
$("roomGuideClose").onclick=closeRooms;$("roomUpgrade").onclick=()=>{closeRooms();openPanel("upgrades");};roomGuide.addEventListener("click",e=>{if(e.target===roomGuide)closeRooms()});
function jumpRoom(x,z,angle,name){if(!available||!walkable(x,z))return false;route=[];arrival=null;finger=null;keys={};gesture=null;position={x,z};yaw=angle;updateLocation();updateHubCamera(0);note("Welcome to "+name+"!");return true;}
for(let [id,x,z,angle,name,panel] of [["roomWelcome",0,3.25,0,"Welcome hall","friends"],["roomGallery",-11.15,0,0,"Discovery Gallery","collection"],["roomOutfitter",11.15,0,0,"Explorer Outfitter","store"],["roomHatchery",4.15,8.15,Math.PI,"Wildlife Sanctuary","pets"],["roomCalm",-4.15,8.15,Math.PI,"Calm Cove","calm"],["roomDock",0,-16.8,0,"Clubhouse dock","islands"]]){
 $(id).onclick=()=>{closeRooms();if(panel==="pets"){location.href="ezra-pet-dino.html?v=19";return;}if(panel==="calm"){location.href="ezra-calm-corner.html";return;}if(panel==="islands"){dock();return;}if(!jumpRoom(x,z,angle,name)){openPanel(panel);return;}if(panel==="collection"||panel==="store")openPanel(panel);};
}
$("hubHatchery").onclick=()=>{location.href="ezra-pet-dino.html?v=19"};$("hubSail").onclick=()=>dock();$("continue").onclick=()=>{closePanel();dock()};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if(!roomGuide.hidden)closeRooms();else if(!drawer.hidden)closePanel()}});
function surface(color,tex=null){let k=color+":"+(tex?tex.uuid:"");if(!matCache.has(k)){let type=["#a76f48","#8f6546","#674c36","#654b30","#59462e","#7b6044","#87684b","#7d5b40","#dfcba7","#906d4d","#cbb092","#eed3a4","#574a38","#655243"].includes(color)?"wood":["#adae9e","#8d8572"].includes(color)?"stone":color==="#e1d2b2"?"sand":null;matCache.set(k,tex?F.surface({color,map:tex,roughness:.88}):type?window.EzraViewV17.material(color,type):F.surface({color,roughness:.88}));}return matCache.get(k);}
function box(x,y,z,w,h,d,color,tex=null,rot=0){let mat=surface(color,tex);let m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.rotation.y=rot;scene.add(m);return m;}
function cylinder(x,y,z,r1,r2,h,color,seg=14){const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,seg),surface(color));o.position.set(x,y,z);scene.add(o);return o;}
function sphere(x,y,z,sx,sy,sz,c){let o=new T.Mesh(new T.SphereGeometry(1,12,9),surface(c));o.scale.set(sx,sy,sz);o.position.set(x,y,z);scene.add(o);return o;}
function plank(x,y,z,w,h,d,c="#a76f48"){return box(x,y,z,w,h,d,c)}
function col(x1,x2,z1,z2){objects.push([x1,x2,z1,z2]);}
function canvasTex(w,h,draw){let c=document.createElement("canvas");c.width=w;c.height=h;let ctx=c.getContext("2d");draw(ctx,w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearFilter;if(renderer?.capabilities)t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;}
function rng(seed){let s=seed;return()=>((s=(1664525*s+1013904223)>>>0)/4294967296)}
function woodTexture(kind){let r=rng(kind===0?319:123);return canvasTex(512,512,(c,w,h)=>{let base=kind===0?["#b98757","#be905c","#ae7848","#c49a69"]:["#d3a77c","#d8b18a","#c99e75","#d6ad86"];for(let i=0;i<8;i++){let y=i*64;c.fillStyle=base[i%4];c.fillRect(0,y,w,64);c.fillStyle="#57351e55";c.fillRect(0,y+62,w,2);c.fillStyle="#f3dbb64a";c.fillRect(0,y+2,w,1);for(let k=0;k<110;k++){let x=r()*w,yy=y+3+r()*57,len=15+r()*120;c.strokeStyle=r()>.45?"#623c2740":"#f8e4bf35";c.lineWidth=.35+r()*1.1;c.beginPath();c.moveTo(x,yy);c.bezierCurveTo(x+len*.25,yy+r()*2-1,x+len*.75,yy+r()*3-1,x+len,yy+r()*2-1);c.stroke();}}});}
function sign(text,x,y,z,w,h,color="#234c3a",rot=0){let t=canvasTex(512,160,(c,W,H)=>{c.fillStyle=color;c.fillRect(0,0,W,H);c.strokeStyle="#e4cc9a";c.lineWidth=8;c.strokeRect(12,12,W-24,H-24);c.fillStyle="#fff2d1";c.font="bold 44px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(text,W/2,H/2,W-44);});return box(x,y,z,w,h,.06,"#ffffff",t,rot);}
function friendTexture(f,phones){return imageTexture(f.image,(c,img)=>{c.drawImage(img,0,0,256,256);if(f.id==="bear"&&phones){c.lineWidth=10;c.strokeStyle="#344e62";c.lineCap="round";c.beginPath();c.moveTo(61,77);c.bezierCurveTo(62,-5,179,-5,199,77);c.stroke();c.fillStyle="#305269";c.fillRect(52,66,17,42);c.fillRect(192,66,17,42);c.fillStyle="#93c7d4";c.fillRect(55,70,11,34);c.fillRect(195,70,11,34);}});}
function refreshFriendArt(){let eq=club.game().equipped;hubExplorer?.outfit(eq);for(let f of friendSprites)f.rig?.outfit(eq);}
function imageTexture(src,fn){let c=document.createElement("canvas");c.width=c.height=256;let ctx=c.getContext("2d");ctx.fillStyle="#a8b49a";ctx.fillRect(0,0,256,256);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;let img=new Image();img.onload=()=>{try{fn?fn(ctx,img):ctx.drawImage(img,0,0,256,256);tex.needsUpdate=true}catch(e){console.warn("Picture unavailable",src)}};img.src=src;return tex;}
function sprite(tex,x,y,z,size=1.7){const o=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));o.position.set(x,y,z);o.scale.set(size,size,1);scene.add(o);return o;}
function mark(id,label,x,y,z,tx,tz,action,wide=false){let b=document.createElement("button");b.className="world-marker"+(wide?" important":"");b.textContent=label;b.hidden=true;b.onclick=()=>{if(available&&!paused)jumpRoom(tx,tz,yaw,roomAt(tx,tz));action()};markerHost.append(b);let obj={id,label,x,y,z,tx,tz,b,action};markerList.push(obj);return obj;}
function adoptMaterialAtlas(maps){
 let img=new Image();img.onload=()=>{for(let i=0;i<maps.length;i++){let t=maps[i],cv=t.image,c=cv.getContext("2d"),w=img.width/2,h=img.height/2;c.clearRect(0,0,cv.width,cv.height);c.drawImage(img,(i%2)*w,Math.floor(i/2)*h,w,h,0,0,cv.width,cv.height);t.needsUpdate=true;}};img.src="assets/clubhouse-materials-v9.png";img.onerror=()=>{img.onerror=null;img.src="assets/clubhouse-materials.png";};
}
function textureRepeat(t,x,y){t.wrapS=t.wrapT=1000;t.repeat.set(x,y);return t;}
function lamp(x,y,z,post=false){if(post){cylinder(x,y-1.15,z,.09,.13,2.25,"#574a38");cylinder(x,y-2.19,z,.24,.3,.12,"#655243");}
 box(x,y+.23,z,.45,.1,.45,"#654b30");box(x,y-.23,z,.43,.09,.43,"#59462e");
 let light=new T.Mesh(new T.BoxGeometry(.30,.38,.30),new T.MeshBasicMaterial({color:"#ffe6a1"}));light.position.set(x,y,z);scene.add(light);
 for(let dx of [-.20,.20])for(let dz of [-.20,.20])box(x+dx,y,z+dz,.045,.49,.045,"#624c2d");
 cylinder(x,y+.33,z,0,.32,.20,"#70583c",4);
}
function rock(x,y,z,sx,sy,sz,tex){let o=new T.Mesh(new T.SphereGeometry(1,19,12),surface("#adae9e",tex));o.scale.set(sx,sy,sz);o.rotation.set(.2,x*.17,.11);o.position.set(x,y,z);scene.add(o);return o;}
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
function contactShadow(x,z,w,d){let t=canvasTex(128,128,(c,W,H)=>{let g=c.createRadialGradient(64,64,5,64,64,64);g.addColorStop(0,"rgba(44,32,21,.48)");g.addColorStop(.55,"rgba(44,32,21,.25)");g.addColorStop(1,"rgba(44,32,21,0)");c.fillStyle=g;c.fillRect(0,0,W,H);});let m=new T.Mesh(new T.BoxGeometry(w,.008,d),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.position.set(x,.059,z);scene.add(m);return m;}
function buildWings(wood,wallWood,stone,weave){
 const roomMark=(room,...args)=>{let m=mark(...args);m.room=room;return m};
 function wall(x,y,z,w,h,d,c){return box(x,y,z,w,h,d,c,wallWood);}
 function frame(x,y,z,w,h,rot=0){let m=box(x,y,z,w+.17,h+.17,.12,"#674c36",null,rot);let o=box(x,y,z+.08,w,h,.028,"#e2dfd1",null,rot);o.material=o.material.clone();framePictures.push(o);return o;}
 function posterAtlas(x,y,z,w,h,file,index,cols,rows,rot=0){let tex=imageTexture("assets/"+file,(c,img)=>{let sw=img.width/cols,sh=img.height/rows;c.drawImage(img,(index%cols)*sw,Math.floor(index/cols)*sh,sw,sh,0,0,256,256);});box(x,y,z,w+.13,h+.13,.10,"#7b6044",null,rot);box(x,y,z+(rot===Math.PI?-.072:.072),w,h,.026,"#fff",tex,rot);}
 function sideHall(side,wallColor,floorColor){let cx=side*11.72;box(cx,-.26,0,7.70,.42,9.9,"#fff",wood);box(cx,-.67,0,7.70,.43,9.9,"#8f6546");wall(side*15.48,2.07,0,.25,4.18,9.9,wallColor);wall(cx,2.07,-4.92,7.7,4.18,.25,wallColor);wall(cx,2.07,4.92,7.7,4.18,.25,wallColor);box(cx,4.27,0,7.72,.29,9.9,"#d5c1a1",wallWood);for(let z of [-4.67,-1.6,1.6,4.67])box(cx,4.08,z,7.72,.23,.22,"#78583d");box(cx,.025,0,5.25,.036,7.7,floorColor);lamp(cx,3.55,-2.1);lamp(cx,3.55,2.1);}
 sideHall(-1,"#c2d1b7","#b7c2a2");sideHall(1,"#ecd3b1","#c8a87c");
 // Discovery Gallery: green paneling, glass-fronted displays, actual saved photographs.
 sign("DISCOVERY GALLERY",-11.75,3.59,-4.72,5.4,.65,"#325d4d");
 for(let row=0;row<2;row++)for(let i=0;i<4;i++)frame(-14.43+i*1.79,2.75-row*1.25,-4.72,1.32,.92);
 box(-11.75,.34,-3.96,6.3,.68,.82,"#906d4d",wood);
 for(let i=0;i<4;i++){let x=-14.05+i*1.53;box(x,.78,-3.96,1.25,.13,.82,"#dfcba7");for(let n=0;n<3;n++)box(x-.32+n*.23,1.00,-4.02,.17,.32,.26,["#597c67","#a86f50","#b8a16f"][n]);}
 col(-15.0,-8.5,-4.43,-3.52);
 // Fossil plinth with bone fragments and a shell display, museum object rather than marker text.
 box(-13.74,.42,2.6,2.0,.81,2.1,"#80674e",wood);box(-13.74,.87,2.6,2.08,.13,2.15,"#cbb092");col(-14.78,-12.67,1.46,3.69);
 for(let j=0;j<5;j++){let b=cylinder(-14.25+j*.24,1.02+Math.sin(j*.6)*.08,2.48,.057,.057,.58,"#ebddbc",9);b.rotation.z=1.1-j*.09;sphere(-14.25+j*.24,1.2,2.48,.075,.075,.075,"#e0d0ad");}
 for(let j=0;j<12;j++){let a=j*.57,r=.24-.015*j;sphere(-13.21+Math.cos(a)*r,1.05,2.85+Math.sin(a)*r,.05,.049,.05,"#ccbb92");}
 sign("FOSSIL TABLE",-13.74,1.58,3.72,1.65,.38,"#695741",Math.PI);
 posterAtlas(-11.0,2.35,4.65,2.5,1.7,"island-vistas-a.png",2,3,2,Math.PI);
 roomMark("Discovery Gallery","galleryBrowse","📔 Browse collection",-11.7,2.15,-3.98,-11.7,-2.97,()=>openPanel("collection"),true);
 roomMark("Discovery Gallery","galleryHome","🚪 Welcome hall",-7.99,2.15,0,-5.7,1.2,()=>note("Welcome hall"));
 // Outfitter: warm woods, stocked display shelves, backpack wardrobe, cash desk.
 sign("EXPLORER OUTFITTER",11.73,3.55,-4.73,5.6,.65,"#664a33");
 for(let y of [.72,1.61,2.50])box(11.74,y,-4.34,6.0,.13,.80,"#8d6747",wood);
 for(let j=0;j<8;j++){let x=8.98+(j%4)*1.64,y=.995+Math.floor(j/4)*.89,c=["#557b68","#b17d55","#7798a3","#cfac6d"][j%4];let p=box(x,y,-4.32,.68,.48,.43,c);box(x,y,-4.08,.40,.17,.02,"#ead4a5");box(x,y+.26,-4.35,.22,.09,.14,"#7d5b40");}
 col(8.65,14.85,-4.78,-3.87);
 box(13.6,.58,2.42,2.15,1.16,2.85,"#a9865d",wood);box(13.60,1.22,2.42,2.28,.15,2.98,"#eed3a4");col(12.40,14.80,.90,3.95);
 box(13.35,1.50,2.30,.63,.52,.41,"#3c5350");box(13.35,1.57,2.06,.46,.20,.025,"#a6d7c7");for(let i=0;i<4;i++)cylinder(13.86+i*.08,1.32,2.80,.105,.105,.022,"#e7be62");
 sign("CHECKOUT",13.58,.70,.88,1.7,.42,"#56483a",Math.PI);
 // The original concept sheet is an outfit poster, not a pre-rendered gameplay screenshot.
 posterAtlas(10.0,2.30,4.64,1.44,2.47,"explorer-turnaround.png",0,4,1,Math.PI);
 roomMark("Explorer Outfitter","outfitShop","🪙 Browse store",13.5,1.83,1.0,11.65,1.8,()=>openPanel("store"),true);
 roomMark("Explorer Outfitter","outfitHome","🚪 Welcome hall",7.99,2.15,0,5.9,1.1,()=>note("Welcome hall"));
 // Rear wings: insulated design, warm hatchery and soft sensory retreat.
 function rearHall(cx,c,floor){box(cx,-.26,9.22,7.38,.42,6.94,"#fff",wood);wall(cx,2.05,12.66,7.38,4.15,.25,c);for(let xx of [cx-3.69,cx+3.69])wall(xx,2.05,9.22,.24,4.15,6.94,c);box(cx,4.26,9.22,7.38,.28,6.94,"#d7c8a8",wallWood);for(let z of [6.2,9.3,12.32])box(cx,4.06,z,7.38,.22,.23,"#87684b");box(cx,.023,9.3,5.56,.03,4.9,floor);lamp(cx,3.52,10.8);}
 rearHall(4.15,"#e8d8aa","#c7b698");rearHall(-4.15,"#b7d8cf","#84b9b7");
 // Hatchery: nests on a real counter, incubator, nursery pictures, golden lamps.
 sign("DINOSAUR HATCHERY",4.15,3.54,12.45,5.6,.64,"#6b7045",Math.PI);
 box(4.15,.49,11.27,5.8,.94,1.56,"#ad8a5a",wood);box(4.15,1.01,11.27,5.95,.12,1.70,"#dfc290");col(1.02,7.28,10.39,12.08);
 for(let i=0;i<4;i++){let x=2.00+i*1.43,z=11.13;let nest=cylinder(x,1.15,z,.55,.46,.23,"#bd9559",20);for(let j=0;j<14;j++){let a=j*Math.PI*2/14;sphere(x+Math.cos(a)*.45,1.23,z+Math.sin(a)*.45,.095,.065,.079,"#d0ae72");}let e=sphere(x,1.56,z,.285,.43,.28,["#e3d5b3","#9ab989","#c8a6a6","#a9c5c9"][i]);for(let j=0;j<5;j++){let a=j*2.4;sphere(x+Math.cos(a)*.17,1.60+(j%2)*.16,z+Math.sin(a)*.18,.035,.047,.038,"#b4a487");}}
 posterAtlas(2.0,2.46,12.42,1.28,1.23,"dino-atlas-a.png",0,3,2,Math.PI);posterAtlas(4.15,2.46,12.42,1.28,1.23,"dino-atlas-a.png",1,3,2,Math.PI);posterAtlas(6.3,2.46,12.42,1.28,1.23,"dino-atlas-a.png",2,3,2,Math.PI);
 box(6.88,.40,8.10,1.20,.80,1.54,"#9b8762",wood);col(6.23,7.48,7.27,8.9);let incubator=box(6.88,1.12,8.10,1.08,.63,1.12,"#90aea2");box(6.88,1.29,7.52,.67,.24,.02,"#d2eee0");
 roomMark("Wildlife Sanctuary","hatchPlay","🥚 Hatch eggs & care",4.15,2.04,11.1,4.15,9.8,()=>location.href="ezra-pet-dino.html?v=19",true);
 roomMark("Wildlife Sanctuary","hatchHome","🚪 Welcome hall",4.15,2.15,5.89,4.15,4.5,()=>note("Welcome hall"));
 // Calm Cove: aquarium glass, fish, woven cushions, quiet sensory station.
 sign("CALM COVE",-4.15,3.54,12.45,5.4,.64,"#3d7376",Math.PI);
 box(-4.15,.48,11.28,4.83,.94,1.35,"#8cb0ac",wood);box(-4.15,1.02,11.28,4.92,.11,1.45,"#e0d7bf");col(-6.72,-1.60,10.48,12.07);
 // Open-view aquarium with real moving model fish, sandy bottom, aquatic plants and reflective glass edges.
 box(-4.15,1.29,11.3,4.43,.46,1.2,"#6c9d9d");box(-4.15,1.58,11.90,4.45,.98,.03,"#75b9b9");
 let glass=new T.Mesh(new T.BoxGeometry(4.5,.99,1.24),new T.MeshBasicMaterial({color:"#7bcbd2",transparent:true,opacity:.19,depthWrite:false}));glass.position.set(-4.15,1.68,11.3);scene.add(glass);
 for(let x of [-6.38,-1.92])for(let z of [10.67,11.93])box(x,1.68,z,.07,1.1,.07,"#577b7a");
 for(let j=0;j<8;j++){let x=-6.0+j*.53;let a=sphere(x,1.34,11.78,.095,.24+(j%3)*.12,.10,"#4b9877");a.rotation.z=Math.sin(j)*.3;}
 for(let i=0;i<5;i++){let f=new T.Group(),x=-5.9+i*.83,y=1.58+(i%2)*.24;scene.add(f);f.position.set(x,y,11.30+(i%3)*.13);let model=window.EzraRigs.lib(T);model.ell(f,["#e5a855","#b7d8de","#ecbaba"][i%3],0,0,0,.075,.084,.16);let tail=model.add(f,"cone","#d8bc77",0,0,.16,.09,.13,.07);tail.rotation.x=Math.PI/2;model.ell(f,"#263b3a",.055,.02,-.099,.016,.017,.016);aquariumFish.push({o:f,x,y,phase:i*2.3});}
 // Soft floor seating and tactile sensory table.
 box(-6.30,.27,8.15,1.68,.43,1.7,"#c0d1ce");sphere(-6.30,.62,8.15,.72,.31,.70,"#acd0ca");col(-7.2,-5.42,7.26,9.05);
 box(-2.02,.36,8.60,1.48,.71,1.72,"#b9a78d",wood);box(-2.02,.76,8.60,1.68,.13,1.84,"#ddcfb2");col(-2.89,-1.18,7.59,9.59);
 for(let j=0;j<3;j++){let x=-2.02,y=.95+j*.03,z=8.12+j*.43;let jar=cylinder(x,y,z,.17,.17,.32,["#a6c0bc","#c1a7c8","#9cc7ce"][j],18);cylinder(x,y+.19,z,.18,.18,.07,"#e1d3c4");for(let q=0;q<5;q++)sphere(x+Math.cos(q*2.1)*.14,y+Math.sin(q*2.1)*.10,z+Math.sin(q*2.1)*.13,.025,.025,.025,"#f0d7a0");}
 roomMark("Calm Cove","calmPlay","💧 Explore sensory activities",-2.02,1.42,8.60,-3.44,8.60,()=>location.href="ezra-calm-corner.html",true);
 roomMark("Calm Cove","calmHome","🚪 Welcome hall",-4.15,2.15,5.89,-4.15,4.5,()=>note("Welcome hall"));
 sign("GALLERY",-7.68,3.55,0,2.95,.53,"#325d4d",Math.PI/2);sign("OUTFITTER",7.68,3.55,0,2.95,.53,"#664a33",-Math.PI/2);
 sign("CALM COVE",-4.15,3.55,5.50,3.0,.53,"#3d7376",Math.PI);sign("HATCHERY",4.15,3.55,5.50,3.0,.53,"#6b7045",Math.PI);
}
function build(){scene=new T.Scene();scene.background=new T.Color("#d5c8b0");skyDome=window.EzraViewV17.sky(scene,86);camera=new T.PerspectiveCamera(73,1,.09,100);
let dome=new T.HemisphereLight("#d2e8ff","#594839",1.65);scene.add(dome);
let sun=new T.DirectionalLight("#ffe3ba",2.0);sun.position.set(-6,10,5);scene.add(sun);
let fill=new T.DirectionalLight("#c4edff",.65);fill.position.set(6,5,-8);scene.add(fill);
if(T.PointLight){for(const [x,y,z] of [[-3,3.1,-2.6],[3,3.1,-2.6],[0,3.5,2.5]]){let glow=new T.PointLight("#ffd499",12,9,2);glow.position.set(x,y,z);scene.add(glow);}}
if(T.Fog)scene.fog=new T.Fog("#b9deed",28,84);
F.shadowSun(sun,{radius:20,far:55,mapSize:1024});

const wood=textureRepeat(woodTexture(0),1.65,1.8),wallWood=textureRepeat(woodTexture(1),1.1,1.1);
 const stone=textureRepeat(canvasTex(512,512,(c,w,h)=>{c.fillStyle="#8d8572";c.fillRect(0,0,w,h);}),2,2);
 waterTex=textureRepeat(canvasTex(512,512,(c,w,h)=>{c.fillStyle="#4b9ca7";c.fillRect(0,0,w,h);let r=rng(160);for(let i=0;i<420;i++){c.strokeStyle=r()>.5?"#77cbd140":"#2d849b35";let x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+11,y-4,x+25,y);c.stroke();}}),12,11);
 materialMaps=[wood,wallWood,stone,waterTex];adoptMaterialAtlas(materialMaps);
box(0,-.26,0,16,.42,11.6,"#ffffff",wood);
// Floor grain and board joints are already in the material; no duplicate fake seams.
box(0,-.67,0,16.5,.43,12,"#8f6546");
sphere(0,-1.03,2,20,.19,15.0,"#e1d2b2");box(0,-1.31,-17,85,.25,65,"#ffffff",waterTex);
for(let i=0;i<19;i++){let x=-33+i*3.6;plank(x,-1.16,-19-(i%3)*3,2.7,.016,.08,"#b1e4df");}
for(let x of [-6,6]){box(x,2.1,-5.75,4,4.2,.35,"#f1ece1",wallWood);}
box(0,3.7,-5.75,4.1,1,.35,"#efe0bc",wallWood);
box(-3,2.1,-5.75,2,4.2,.35,"#f1ece1",wallWood);box(3,2.1,-5.75,2,4.2,.35,"#f1ece1",wallWood);
for(let x of [-1.78,1.78]){box(x,1.8,-5.66,.25,3.6,.46,"#79543d");}
box(0,3.34,-5.65,3.7,.29,.45,"#79543d");lamp(-2.24,2.81,-5.36);lamp(2.24,2.81,-5.36);sign("THE DOCK",0,3.97,-5.04,2.6,.46);
for(let x of [-7.85,7.85]){
 box(x,2.15,-3.65,.28,4.3,4.30,"#f1ece1",wallWood);box(x,2.15,3.65,.28,4.3,4.30,"#f1ece1",wallWood);
 box(x,3.73,0,.35,1.12,3.12,"#e9d6bc",wallWood);
 for(let z of [-1.54,1.54])box(x,1.68,z,.43,3.37,.23,"#79543d");
 box(x,3.27,0,.43,.25,3.26,"#79543d");
}
for(let [x,w] of [[-6.83,2.34],[0,5.2],[6.83,2.34]])box(x,2.1,5.75,w,4.2,.3,"#f1ece1",wallWood);
for(let x of [-4.15,4.15]){box(x,3.72,5.75,3.2,1.00,.35,"#e9d6bc",wallWood);for(let d of [-1.57,1.57])box(x+d,1.68,5.75,.21,3.36,.43,"#79543d");box(x,3.28,5.75,3.4,.26,.43,"#79543d");}
// High exposed timber rafters and sloping roof, safely above the follow camera.
for(let side of [-1,1]){let roof=box(side*4.15,6.1,0,9.05,.24,12.4,"#9f7448",wallWood);roof.rotation.z=-side*.38;roof.userData.noShadow=true;
 for(let z of [-5.55,-2.8,0,2.8,5.55]){let r=box(side*4.13,5.92,z,9.0,.28,.26,"#573a27",wood);r.rotation.z=-side*.38;r.userData.noShadow=true;}
}
// Close both gables with a continuous timber wall above the main door height.
for(let z of [-5.75,5.75]){
 let v=[-8.0,4.19,z,8.0,4.19,z,0,7.63,z],g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("uv",new T.Float32BufferAttribute([0,0,3,0,1.5,1],2));g.setIndex([0,1,2,2,1,0]);g.computeVertexNormals();
 // Two faces with independent normals avoid cancellation.
 let g2=new T.BufferGeometry();g2.setAttribute("position",new T.Float32BufferAttribute([...v,...v],3));g2.setAttribute("uv",new T.Float32BufferAttribute([0,0,3,0,1.5,1,0,0,3,0,1.5,1],2));g2.setIndex([0,1,2,5,4,3]);g2.computeVertexNormals();
 let end=new T.Mesh(g2,surface("#a88b62",wallWood));end.userData.noShadow=true;scene.add(end);
 for(let x of [-5.5,-2.8,0,2.8,5.5]){let top=7.45-Math.abs(x)*.39;box(x,(top+4.2)/2,z+(z<0?.13:-.13),.18,top-4.2,.16,"#765136",wood);}
}
for(let z of [-5.55,-2.8,0,2.8,5.55]){let b=box(0,4.32,z,15.8,.22,.24,"#775035",wood);b.userData.noShadow=true;}

for(let x of [-7.6,7.6])for(let z of [-5.5,5.45])box(x,2.05,z,.36,4.3,.36,"#765139");
// Warm pale trim, larger doorway and carefully proportioned details.
for(let x of [-1.83,1.83]){box(x,1.82,-5.39,.11,3.64,.12,"#c0a582");box(x,.12,-5.45,.37,.16,.31,"#d5c3a3");}
box(0,3.49,-5.41,3.92,.12,.12,"#c0a582");
for(let x of [-6.8,6.8]){cylinder(x,.35,4.65,.44,.30,.70,"#bda17a",24);cylinder(x,.71,4.65,.42,.42,.10,"#d2b88b",24);}
for(let x of [-7.62,7.62]){for(let z of [-3.7,3.7]){box(x,.13,z,.13,.24,3.75,"#d5c5a4");}}
// central woven runner
let weave=canvasTex(256,512,(c,w,h)=>{c.fillStyle="#78978b";c.fillRect(0,0,w,h);for(let i=0;i<w;i+=5){c.fillStyle=i%10?"#90aba0":"#66887c";c.fillRect(i,0,1,h);}for(let i=0;i<h;i+=4){c.fillStyle="#b0c6a12d";c.fillRect(0,i,w,1);}c.strokeStyle="#c9ba8a";c.lineWidth=8;c.strokeRect(10,10,w-20,h-20);});box(0,.015,-1.2,2.8,.035,7.2,"#ffffff",weave);for(let x of [-1.32,1.32])box(x,.04,-1.2,.07,.016,7,"#c2d3ab");
// Original forest lodge architectural trim, hand-built with bevelled geometry.
 const bevelGeo=(w,h,d,b=.035)=>{let g=new T.BoxGeometry(w,h,d,6,6,6),pa=g.attributes.position;for(let i=0;i<pa.count;i++){let v=new T.Vector3(pa.getX(i),pa.getY(i),pa.getZ(i)),q=new T.Vector3(clamp(v.x,-w/2+b,w/2-b),clamp(v.y,-h/2+b,h/2-b),clamp(v.z,-d/2+b,d/2-b));v.sub(q).normalize().multiplyScalar(b).add(q);pa.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();return g;};
 function timber(x,y,z,w,h,d,color="#805332",rot=0){let m=new T.Mesh(bevelGeo(w,h,d,Math.min(.035,w*.15,h*.15,d*.15)),surface(color,wallWood));m.position.set(x,y,z);m.rotation.y=rot;scene.add(m);return m;}
 // Layered teal-painted dado and deep structural frame around the dock.
 for(let side of [-1,1]){
  const cx=side*4.95;
  box(cx,.57,-5.49,6.0,1.14,.08,"#315f54",wallWood);
  for(let j=0;j<7;j++)timber(side*(2.1+j*.82),.55,-5.38,.11,1.14,.12,"#426a5b");
  timber(cx,1.18,-5.35,5.98,.13,.18,"#9d7148");
  timber(cx,.09,-5.32,5.98,.18,.20,"#67472f");
  timber(side*1.94,1.89,-5.27,.31,3.78,.34,"#96663c");
  timber(side*7.66,2.06,-5.31,.33,4.12,.40,"#805333");
  for(let y of [.34,3.03]){timber(side*1.94,y,-5.06,.41,.12,.09,"#b28b52");cylinder(side*1.94,y,-4.99,.045,.045,.052,"#68513a",12).rotation.x=Math.PI/2;}
  let brace=timber(side*2.30,3.36,-5.27,.24,.87,.28,"#886039");brace.rotation.z=-side*.69;
  for(let i=0;i<8;i++){let x=side*(2.34+i*.68);box(x,4.15,-5.36,.07,.12,.16,"#513e2e");}
 }
 timber(0,3.51,-5.24,4.06,.28,.38,"#80522f");timber(0,3.67,-5.18,4.28,.10,.21,"#bf945f");
 // Rounded brass lantern brackets, wicker baskets and barrel staves.
 function barrel(x,z,r=.42,h=.78){cylinder(x,h*.51,z,r*.91,r*.91,h,"#90623c",24);for(let i=0;i<18;i++){let a=i/18*Math.PI*2,st=timber(x+Math.sin(a)*r*.88,h*.50,z+Math.cos(a)*r*.88,.115,h,.10,["#a77545","#b78b55","#92643d"][i%3],a);}for(let y of [.14,h-.14])cylinder(x,y,z,r*.99,r*.99,.073,"#5b5144",32);cylinder(x,h,z,r*.84,r*.84,.035,"#bd9764",28);contactShadow(x,z,r*2.3,r*2.3);}
 barrel(-2.72,-4.73,.34,.70);barrel(2.68,-4.77,.34,.66);
 // A framed field map beside the door and botanical decorations.
 for(let x of [-6.95,6.95]){timber(x,2.9,-5.21,.17,1.7,.21,"#845a3a");}
 // A stepped stone sill, actual physical threshold (does not block the path).
 for(let i=0;i<7;i++){let m=box(-1.46+i*.487,.025,-5.37,.465,.07,.36,["#a5a18a","#c4b69a","#b5ad95"][i%3],stone);m.rotation.y=Math.sin(i)*.018;}
 // A thicker textured woven carpet, braided edge and subtle geometric border.
 for(let z of [-4.71,2.31])timber(0,.045,z,2.72,.035,.07,"#c5ac76");

// Collection wall with real individual pictures
sign("MY COLLECTION",-4.8,3.65,-5.23,4.5,.56);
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
sign("EXPLORER STORE",4.75,3.65,-5.23,4.8,.56);
for(let y of [1.22,2.2,3.0])box(4.8,y,-5.03,4.5,.14,.8,"#8c684b");
// Stock the shelves with recognizable original adventure tools, not placeholder cubes.
function bottle(x,y,z,color){cylinder(x,y+.18,z,.12,.14,.36,color,24);sphere(x,y+.35,z,.12,.07,.12,color);cylinder(x,y+.42,z,.075,.075,.09,"#665943",18);box(x,y+.15,z+.13,.17,.13,.014,"#e5cf9e");}
function binoculars(x,y,z){for(let d of [-.17,.17]){let b=cylinder(x+d,y+.16,z,.13,.16,.30,"#334c46",24);b.rotation.x=Math.PI/2;let f=cylinder(x+d,y+.16,z+.17,.105,.105,.025,"#87b5ba",24);f.rotation.x=Math.PI/2;let rim=cylinder(x+d,y+.16,z+.15,.145,.145,.05,"#665643",24);rim.rotation.x=Math.PI/2;}box(x,y+.16,z,.18,.07,.13,"#273e39");}
function satchel(x,y,z,c){sphere(x,y+.22,z,.30,.24,.14,c);sphere(x,y+.28,z+.1,.27,.15,.065,"#b9945e");for(let d of [-.1,.1]){box(x+d,y+.2,z+.16,.036,.23,.028,"#755233");box(x+d,y+.15,z+.18,.068,.06,.018,"#bba975");}}
function journals(x,y,z){for(let j=0;j<4;j++){let m=box(x-.22+j*.14,y+.20,z,.12,.37+(j%2)*.06,.30,["#764b34","#526d54","#b0955e","#58656f"][j]);box(x-.22+j*.14,y+.22,z+.151,.09,.025,.012,"#d5c5a5");}}
function rolledMaps(x,y,z){for(let k=0;k<3;k++){let m=cylinder(x-.12+k*.12,y+.06+k*.06,z,.066,.066,.49,"#dfc99c",20);m.rotation.z=Math.PI/2;let band=cylinder(x-.12+k*.12,y+.06+k*.06,z,.070,.070,.056,"#997145",18);band.rotation.z=Math.PI/2;}}
satchel(3.10,1.30,-4.96,"#8a6447");binoculars(4.6,1.30,-4.94);bottle(6.02,1.30,-4.98,"#688e73");bottle(6.37,1.30,-4.98,"#9a6944");
journals(3.1,2.28,-4.97);rolledMaps(4.65,2.29,-4.96);satchel(6.13,2.29,-4.97,"#467d76");

box(4.8,.58,-3.28,4.3,1.16,1.0,"#b59a72",wood);for(let x of [3.3,4.8,6.3]){box(x,.6,-2.76,1.24,.82,.055,"#aa855d");box(x,.77,-2.71,.25,.035,.052,"#e5c78e");}box(4.8,1.21,-3.28,4.55,.15,1.17,"#e1c798");
sign("COINS",4.9,.64,-2.73,1.9,.5);col(2.45,7.15,-3.98,-2.57);
let cap=new T.Mesh(new T.CylinderGeometry(0,.24,.57,18),new T.MeshLambertMaterial({color:"#e89f61"}));cap.position.set(3.15,1.52,-3.22);scene.add(cap);sphere(3.15,1.83,-3.22,.09,.09,.09,"#f5e9b9");
 box(5.98,1.42,-3.36,.56,.38,.35,"#446354");box(5.98,1.5,-3.16,.34,.13,.02,"#bcdec7");
for(let x of [3.7,4.05]){cylinder(x,1.36,-3.21,.12,.12,.035,"#e6bf55");}
// Stuffy corner: original approved images, cushions and sofa.
box(-4.55,.34,-.8,3.5,.48,2.2,"#8ea89b");box(-4.55,.96,-1.79,3.5,.84,.28,"#8ba397");
for(let i=0;i<3;i++){let x=-5.65+i*1.1;sphere(x,.64,-.73,.53,.13,.92,"#a7bcae");sphere(x,1.14,-1.52,.53,.50,.18,"#a5b7a6");}
for(let [x,color] of [[-5.75,"#e7c69c"],[-3.40,"#efe0c3"]]){let p=sphere(x,.98,-1.18,.32,.34,.18,color);p.rotation.z=x<-4.5?.22:-.24;}
for(let x of [-6.23,-2.87]){box(x,.62,-.8,.31,.51,2.2,"#8ba595");sphere(x,.85,-.8,.19,.18,1.08,"#9bb4a4");}
col(-6.53,-2.57,-2.06,.46);
box(-4.55,.02,1.19,4.3,.03,2.7,"#d7b98d");
 for(let i=0;i<friends.friends.length;i++){let f=friends.friends[i],[x,z]=[[-6.4,2.2],[-5.15,3.75],[-3.5,1.45],[-2.2,3.85],[1.9,2.6],[.9,-1.8]][i],rig=window.EzraRigs.stuffy(T,f.id),o=rig.root;o.position.set(x,0,z);o.rotation.y=Math.PI;rig.outfit(club.game().equipped);scene.add(o);friendSprites.push({id:f.id,o,rig,x,y:0,z,home:{x,z},path:[],wait:i*.65,near:false,cooldown:0,request:null,index:i});}
sign("MY STUFFY FRIENDS",-4.55,2.45,-1.80,3.8,.59,"#456d58");box(-6.17,1.85,-1.80,.12,.75,.13,"#795d45");box(-2.93,1.85,-1.80,.12,.75,.13,"#795d45");
mark("friends","🧸 Stuffy friends",-4.55,2.45,-.45,-4.5,1.0,()=>openPanel("friends")).b.onclick=()=>openPanel("friends");
for(const f of friends.friends){const q=friendSprites.find(v=>v.id===f.id);let m=mark(f.id,f.name,q.x,1.64,q.z,q.x,q.z,()=>{});q.marker=m;m.b.onclick=()=>{if(!available||paused)return;openPanel("friends");friends.hello(f.id);};}
// Moving friends keep their own location and their own independent animation.
// Hatchery and calm nook: separate interactive stations
let hatch=box(5.88,.45,2.75,3.0,.9,1.5,"#b79570");box(5.88,.97,2.75,3.15,.15,1.6,"#e5c79b");col(4.17,7.5,1.8,3.6);
for(let i=0;i<3;i++){let x=5+i*.84;sphere(x,1.32,2.6,.31,.43,.31,["#e6e0c9","#b5d0b2","#cfbada"][i]);}
sign("HATCHERY",5.77,2.72,5.54,3.3,.65,"#576d46",Math.PI);
let comfy=box(5.2,.25,-.1,2.35,.38,1.3,"#c1c9ae");box(5.9,.62,-.1,.84,.4,1.3,"#a1bba0");col(3.9,6.55,-.85,.67);
sign("CALM COVE",7.63,2.55,-.2,2.9,.64,"#437b81",-Math.PI/2);
mark("hatch","🥚 Hatchery",4.15,2.1,5.64,4.15,8.15,()=>{location.href="ezra-pet-dino.html?v=19"});
mark("calm","💧 Calm Cove",-4.15,2.1,5.64,-4.15,8.15,()=>note("Take a peaceful break."));
mark("collection","📔 Gallery",-7.66,2.16,0,-11.15,0,()=>note("Your discoveries are all here."));
mark("store","🪙 Outfitter",7.66,2.16,0,11.15,0,()=>note("Visit the shelves and shop counter."));
mark("door","🚪 Walk outside",0,2.2,-5.75,0,-8.2,()=>{note("Follow the dock to your boat.");},true);
buildWings(wood,wallWood,stone,weave);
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
mark("home","🏡 Clubhouse",0,2.7,-5.94,0,4.35,()=>{yaw=0;note("Welcome home!")});

// Rocky shore, flowering shrubs and distant islands visible through the doors/windows.
 const r=rng(812);
 for(let side of [-1,1]){
  for(let i=0;i<12;i++){let x=side*(3.0+r()*8.8),z=-7.1-r()*2.7,scale=.45+r()*.72;rock(x,-.77,z,scale*.85,scale*.36,scale*.66,stone);}
  for(let i=0;i<9;i++){let x=side*(16+r()*2.5),z=-4.7+r()*10; if(i%3===0)rock(x,-.7,z,.8,.32,.7,stone);}
 }
 for(let [x,z,sx,sy,sz] of [[-18,-26,9,3.4,5.5],[13,-30,9,4.5,6],[0,-45,13,4.1,8]]){let land=sphere(x,-.8,z,sx,sy*.42,sz,"#79916a");}
 // Soft, texture-backed clouds rather than polygonal white balls.
let cloud=canvasTex(256,128,(c,w,h)=>{for(let i=0;i<6;i++){let x=35+i*36,y=63+Math.sin(i*1.8)*14,rr=36+(i%3)*7;let g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,"rgba(255,255,252,.86)");g.addColorStop(.6,"rgba(255,255,252,.52)");g.addColorStop(1,"rgba(255,255,252,0)");c.fillStyle=g;c.fillRect(0,0,w,h);}});
for(let [x,y,z,w] of [[-24,13,-48,16],[4,15,-57,20],[27,12,-48,14]]){let o=sprite(cloud,x,y,z,w);o.scale.set(w,w*.42,1);}
contactShadow(-4.55,-.8,4.5,3.1);contactShadow(4.8,-3.28,5.4,1.9);contactShadow(5.88,2.75,3.9,2.25);contactShadow(5.2,-.1,3.15,2.0);batchStatic();scene.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.receiveShadow=true; // shadow-casting props added below
 if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius<3&&!o.userData.noShadow)o.castShadow=true;
 if(materialMaps.slice(0,3).includes(o.material.map)){o.material.bumpMap=o.material.map;o.material.bumpScale=.023;} }});refreshPictures();hubExplorer=window.EzraRigs.explorer(T);hubExplorer.outfit(club.game().equipped);scene.add(hubExplorer.root);hubExplorer.root.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true;}});
 buildUpgrades();playerShadow=contactShadow(0,0,.92,.76); if(window.EzraFoliage)window.EzraFoliage.load(T,ts=>{
  const F=window.EzraFoliage;for(let x of [-6.8,6.8])F.use(T,ts[3],scene,x,.70,4.65,1.5,1.75);
  for(let side of [-1,1]){
   F.use(T,ts[0],scene,side*4.2,-.82,-21.3,6.8,8.3);F.use(T,ts[1],scene,side*5.1,-.82,-25.3,7.6,9.3);F.use(T,ts[0],scene,side*6.4,-.82,-9.3,6.2,7.2);F.use(T,ts[1],scene,side*10.2,-.82,-12.0,5.0,6.4);F.use(T,ts[0],scene,side*12.2,-.82,-8.5,5.7,6.5);
   F.use(T,ts[0],scene,side*17,-.82,-5.3,5.0,6.2);for(let j=0;j<7;j++){let x=side*(13+j*1.7),z=-25-(j%3)*2;F.use(T,ts[j%2],scene,x,.0,z,5.2,6.5);}
   for(let i=0;i<5;i++){let x=side*(3.6+i*1.45),z=-8.6+Math.sin(i)*.56;F.use(T,ts[i%2?3:4],scene,x,-.8,z,1.6+i*.12,1.1+i*.08);}
   for(let i=0;i<3;i++){let x=side*17,z=-3+i*3.1;F.use(T,ts[i===1?4:3],scene,x,-.8,z,2.15,1.5);}
  }
 });

}
function buildUpgrades(){
 const M=window.EzraClubhouseUpgrades;
 function group(id,build){const g=new T.Group();g.name=id;scene.add(g);const before=new Set(scene.children);build();for(const object of [...scene.children])if(object!==g&&!before.has(object))g.add(object);upgradeGroups[id]=g;}
 function art(x,y,z,w,h,src,index=0,cols=1,rows=1,rot=0){const tex=imageTexture("assets/"+src,(c,img)=>{let sw=img.width/cols,sh=img.height/rows;c.drawImage(img,(index%cols)*sw,Math.floor(index/cols)*sh,sw,sh,0,0,256,256)});box(x,y,z,w+.13,h+.13,.075,"#70543b",null,rot);let offset=rot===Math.PI?-.047:.047;box(x,y,z+offset,w,h,.025,"#fff",tex,rot);}
 group("meadow-rug",()=>{box(0,.045,2.30,3.4,.025,4.6,"#426e5f");box(0,.061,2.30,3.15,.008,4.35,"#d6ba7c");box(0,.07,2.30,2.97,.008,4.16,"#5b8f73");});
 group("wildlife-print",()=>art(-14.1,2.9,4.67,1.75,1.15,"wildlife-atlas.png",0,3,2,Math.PI));
 group("dino-display",()=>{art(-11.7,2.9,4.67,1.7,1.14,"dino-atlas-a.png",0,3,2,Math.PI);});
 group("farm-cushions",()=>{for(const x of [-5.7,-4.55,-3.43]){const o=sphere(x,.99,-1.17,.40,.38,.19,["#c17b60","#d7ad62","#719279"][Math.round((x+5.7)/1.15)]||"#c17b60");o.rotation.z=.12;}});
 group("river-lamps",()=>{for(let x of [-1.95,1.95]){box(x,.09,-4.6,.25,.15,.25,"#827b69");lamp(x,.57,-4.6);}});
 group("bird-gallery",()=>art(-9.35,2.9,4.67,1.75,1.15,"bird-coast-atlas.png",0,4,2,Math.PI));
 group("reef-porthole",()=>art(-4.15,2.95,12.25,3.25,1.65,"calm-aquarium-reef.png",0,1,1,Math.PI));
 group("canyon-map",()=>art(11.7,2.9,4.67,3.0,1.65,"frontier-canyon-v17.png",0,1,1,Math.PI));
 group("rainforest-botanical",()=>art(-14.1,1.55,4.67,1.7,1.0,"desert-jungle-atlas.png",4,4,2,Math.PI));
 group("fossil-trophy",()=>{art(-11.7,1.55,4.67,1.7,1.0,"dino-atlas-b.png",2,3,2,Math.PI);});
 group("city-light",()=>{sign("CITY EXPLORER",3.4,3.2,5.17,2.7,.60,"#234e66",Math.PI);});
 refreshUpgrades();
}
function refreshUpgrades(){const s=window.EzraClubhouseUpgrades?.sync();if(!s)return;for(const [id,g] of Object.entries(upgradeGroups)){g.visible=!!s.earned[id]&&!!s.placed[id];}}

function refreshPictures(){if(!available&&!scene)return;let s=club.game(),entries=D.zones.flatMap(z=>z.items.map(a=>({z,a}))).filter(q=>s.seen[q.a[0]]||s.done[q.a[0]]);let ks=Object.keys({...s.seen,...s.done});entries.sort((a,b)=>ks.indexOf(b.a[0])-ks.indexOf(a.a[0]));let sig=entries.slice(0,framePictures.length).map(q=>q.a[0]).join();if(sig===lastCollection&&framePictures.length)return;lastCollection=sig;
 framePictures.forEach((m,i)=>{let q=entries[i<6?i:i-6];if(m.material.map)m.material.map.dispose();if(q){let z=q.z,ix=q.a[9],tex=imageTexture("assets/"+z.atlas,(c,im)=>{let w=im.width/z.cols,h=im.height/z.rows;c.drawImage(im,(ix%z.cols)*w,Math.floor(ix/z.cols)*h,w,h,0,0,256,256);});m.material.map=tex;m.material.color.set("#ffffff");}else{m.material.map=canvasTex(256,256,(c)=>{c.fillStyle="#d7d7ba";c.fillRect(0,0,256,256);c.fillStyle="#748d72";c.beginPath();c.ellipse(128,127,41,68,.75,0,Math.PI*2);c.fill();c.strokeStyle="#e7e2c8";c.lineWidth=5;c.beginPath();c.moveTo(85,185);c.lineTo(164,74);c.stroke();});m.material.color.set("#ffffff");}m.material.needsUpdate=true;});
}
function roomAt(x,z){if(z<-5.8)return "Clubhouse dock";if(x<-8.0)return "Discovery Gallery";if(x>8.0)return "Explorer Outfitter";if(z>5.78)return x<0?"Calm Cove":"Wildlife Sanctuary";return "Welcome hall";}
function space(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false;
 if(z<=-5.36&&z>=-6.05&&Math.abs(x)>1.36)return false;
 let main=Math.abs(x)<7.38&&z>-5.37&&z<5.28;
 let sides=Math.abs(z)<1.26&&Math.abs(x)>=7.32&&Math.abs(x)<8.33;
 let wings=Math.abs(x)>8.11&&Math.abs(x)<15.10&&Math.abs(z)<4.56;
 let backs=z>5.22&&z<6.17&&Math.abs(Math.abs(x)-4.15)<1.27;
 let rooms=z>5.98&&z<12.40&&Math.abs(x)>.62&&Math.abs(x)<7.52;
 let dock=Math.abs(x)<1.34&&z<=-5.35&&z>-15.45;
 let landing=Math.abs(x)<3.38&&z<=-15.25&&z>-18.63;
 return main||sides||wings||backs||rooms||dock||landing;
}
function walkable(x,z){return space(x,z)&&!objects.some(([a,b,c,d])=>x>a-.27&&x<b+.27&&z>c-.27&&z<d+.27);}
function segmentClear(a,b,clear=walkable){let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);for(let t=0;t<=d;t+=.16){if(!clear(a.x+dx*t/(d||1),a.z+dz*t/(d||1)))return false;}return clear(b.x,b.z);}
// Grid A* avoids furniture and routes through the open doorway.
function pathTo(x,z,origin=position,clear=walkable){if(!clear(x,z))return [];let to={x,z};if(segmentClear(origin,to,clear))return [to];const step=.5,key=(x,z)=>x+","+z, start=[Math.round(origin.x/step),Math.round(origin.z/step)],goal=[Math.round(x/step),Math.round(z/step)],adj=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]], h=(a,b)=>Math.hypot(a-goal[0],b-goal[1]);let open=[{x:start[0],z:start[1],g:0,f:h(...start),p:null}],seen=new Map(),visited=0;seen.set(key(...start),0);while(open.length&&visited++<5000){open.sort((a,b)=>a.f-b.f);let a=open.shift();if(a.x===goal[0]&&a.z===goal[1]||Math.hypot(a.x*step-x,a.z*step-z)<.8&&segmentClear({x:a.x*step,z:a.z*step},to,clear)){let path=[to];while(a.p){path.unshift({x:a.x*step,z:a.z*step});a=a.p;}let result=[],prev=origin;while(path.length){let i=path.length-1;while(i>0&&!segmentClear(prev,path[i],clear))i--;let p=path[i];if(!segmentClear(prev,p,clear))return [];result.push(p);prev=p;path.splice(0,i+1);}return result;}for(let [dx,dz] of adj){let nx=a.x+dx,nz=a.z+dz,k=key(nx,nz),g=a.g+Math.hypot(dx,dz);if(!clear(nx*step,nz*step)||!segmentClear({x:a.x*step,z:a.z*step},{x:nx*step,z:nz*step},clear)||g>=(seen.get(k)??Infinity))continue;seen.set(k,g);open.push({x:nx,z:nz,g,f:g+h(nx,nz),p:a});}}return [];}
function travel(x,z,then){if(!available){then?.();return;}finger=null;route=pathTo(x,z);arrival=then||null;if(route.length){note("Walking there…");}else{arrival=null;if(Math.hypot(position.x-x,position.z-z)<1)then?.();else note("Walk around the furniture, then try again.");}}
function sailTo(i){
 let s=club.game();if(!Number.isInteger(i)||i<0||i>s.unlocked||i>=D.zones.length||sailing)return;
 let dest="ezra-dino-island.html?zone="+i;
 if(!available||matchMedia("(prefers-reduced-motion: reduce)").matches){location.href=dest;return;}
 if(!drawer.hidden)closePanel();
 const launch=()=>{sailing=true;voyage={start:time,dest,name:D.zones[i].name};position.x=2.5;position.z=-19.0;yaw=0;pitch=-.13;root.classList.add("sailing");markerList.forEach(m=>m.b.hidden=true);note("Sailing to "+voyage.name+"…");$("hubLocation").textContent="On your boat";};
 travel(1.8,-17.1,launch);
}
function dock(){if(sailing)return;if(!available){openPanel("islands");return;}if(!drawer.hidden)closePanel();jumpRoom(0,-16.8,-.35,"Clubhouse dock");openPanel("islands");}
function tap(e){let r=canvas.getBoundingClientRect(),p=V((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1,.5).unproject(camera),o=camera.position.clone(),d=p.sub(o).normalize();if(d.y>=-.015)return;let t=-o.y/d.y;if(t<0||t>45)return;let x=o.x+d.x*t,z=o.z+d.z*t;if(walkable(x,z))travel(x,z);}
function reset(){sailing=false;voyage=null;root.classList.remove("sailing");if(boatGroup)boatGroup.position.z=0;position={...spawn};gesture=null;yaw=0;pitch=-.06;route=[];arrival=null;finger=null;indoor=true;drawer.hidden=true;paused=false;note("Drag to look. Hold an arrow to walk.");updateLocation();}
function updateLocation(){let inside=position.z>-5.8;if(inside!==indoor)indoor=inside;roomNow=roomAt(position.x,position.z);$("hubLocation").textContent=roomNow==="Wildlife Sanctuary"?"Hatchery":roomNow;$("hubHatchery").hidden=roomNow!=="Wildlife Sanctuary"&&roomNow!=="Welcome hall";$("hubHome").hidden=roomNow==="Welcome hall";$("hubSail").textContent="🛶 Islands";}
function updateMarkers(){let w=innerWidth,h=innerHeight;
 for(let m of markerList){let d=Math.hypot(m.x-position.x,m.z-position.z);let indoorMark=!["boat","home"].includes(m.id);if((indoorMark&&!indoor&&m.id!=="door")||(!indoorMark&&indoor)||m.id==="door"&&!indoor){m.b.hidden=true;continue;}
 // Individual friend labels appear only up close; the sofa has a single long-range label.
 if(friends.friends.some(f=>f.id===m.id)&&d>3.0){m.b.hidden=true;continue;}if(m.id==="friends"&&d<3.0){m.b.hidden=true;continue;}if(m.room&&m.room!==roomNow){m.b.hidden=true;continue;}if(["collection","store","calm","hatch"].includes(m.id)&&roomNow!=="Welcome hall"){m.b.hidden=true;continue;}
 let p=V(m.x,m.y,m.z).project(camera),show=p.z>-1&&p.z<1&&Math.abs(p.x)<.88&&Math.abs(p.y)<.70&&d<16;
 m.b.hidden=!show;if(show){m.b.style.left=(p.x*.5+.5)*w+"px";m.b.style.top=(-p.y*.5+.5)*h+"px";}
 }
}
function playerClear(x,z){return walkable(x,z)&&friendSprites.every(f=>{const d=Math.hypot(x-f.x,z-f.z),old=Math.hypot(position.x-f.x,position.z-f.z);return d>=.68||d>old+.001;});}
function move(dx,dz,dt){let nx=position.x+dx*dt,nz=position.z+dz*dt;if(playerClear(nx,nz)){position.x=nx;position.z=nz;return;}if(playerClear(nx,position.z))position.x=nx;else if(playerClear(position.x,nz))position.z=nz;}
function cameraLabel(){$("hubCamera").textContent=hubFirstPerson?"👁 First person":"🧭 Third person";}
function updateHubCamera(dt){
 window.EzraViewV17.camera(camera,dt,{x:position.x,y:0,z:position.z,yaw,pitch,first:hubFirstPerson,eye:1.70,distance:4.1,force:dt===0,clear:(x,z)=>space(x,z)&&walkable(x,z),ground:()=>0,ceiling:()=>indoor?3.90:100});
 if(skyDome)skyDome.position.copy(camera.position);
}
function greet(f,act){
 gesture={f,act,left:act==="hug"?2.5:2.1};f.path=[];f.request=null;f.wait=2.8;f.cooldown=5;f.rig.trigger(act);hubExplorer?.trigger(act);note(friends.hello(f.id,act==="hug"));
}
window.EzraInteractStuffy=(id,act)=>{
 let f=friendSprites.find(q=>q.id===id);if(!f||!available){friends.hello(id,act==="hug");return;}
 if(!drawer.hidden)closePanel();
 if(roomNow!=="Welcome hall"){jumpRoom(0,3.25,0,"Welcome hall");}
 f.request=act;f.path=[];f.wait=0;note(friends.get(id).name+" is coming to you.");
};
const roamSpots=[[-6.7,2.1],[-5.1,3.4],[-3.2,2.2],[-2.4,4.55],[-.9,2.2],[1.8,3.9],[.9,.3],[-1.8,-1.4],[-5.8,4.1]];
function friendClear(f,x,z){if(!walkable(x,z)||roomAt(x,z)!=="Welcome hall")return false;const near=Math.hypot(x-position.x,z-position.z),old=Math.hypot(f.x-position.x,f.z-position.z);if(near<1.10&&near<old-.001)return false;return friendSprites.every(o=>o===f||Math.hypot(x-o.x,z-o.z)>=.66||Math.hypot(x-o.x,z-o.z)>Math.hypot(f.x-o.x,f.z-o.z)+.001);}
function approachPoint(f){let dx=f.x-position.x,dz=f.z-position.z,len=Math.hypot(dx,dz)||1;const a=Math.atan2(dz,dx);for(let offset of [0,.55,-.55,1.1,-1.1,2,-2,Math.PI]){const x=position.x+Math.cos(a+offset)*1.40,z=position.z+Math.sin(a+offset)*1.40;if(friendClear(f,x,z))return {x,z};}return null;}
function planFriend(f,target){f.path=target?pathTo(target.x,target.z,{x:f.x,z:f.z},(x,z)=>friendClear(f,x,z)):[];return f.path.length>0;}
function stepFriends(dt){
 let hall=roomNow==="Welcome hall",nearest=hall?friendSprites.filter(f=>!f.request&&f.cooldown<=0).sort((a,b)=>Math.hypot(a.x-position.x,a.z-position.z)-Math.hypot(b.x-position.x,b.z-position.z))[0]:null;
 for(const f of friendSprites){f.cooldown=Math.max(0,f.cooldown-dt);f.wait=Math.max(0,f.wait-dt);let d=Math.hypot(position.x-f.x,position.z-f.z),walking=false,active=gesture?.f===f;let aim=f.o.rotation.y;
  if(!hall&&f.request)f.request=null;
  if(active){f.path=[];aim=Math.atan2(f.x-position.x,f.z-position.z);}
  else if(hall&&(f.request||(nearest===f&&d<3.15))){if(d<=1.62){f.path=[];if(f.request)greet(f,f.request);else if(f.cooldown<=0){f.rig.trigger("wave");f.cooldown=6;f.wait=2.0;note(friends.get(f.id).name+" says hello.");}aim=Math.atan2(f.x-position.x,f.z-position.z);}
   else if(!f.path.length||f.wait<=0){planFriend(f,approachPoint(f));f.wait=.8;}}
  else if(!f.path.length&&f.wait<=0){const start=(f.index*3+Math.floor(time/3))%roamSpots.length;for(let j=0;j<roamSpots.length;j++){const [x,z]=roamSpots[(start+j)%roamSpots.length];if(friendClear(f,x,z)&&Math.hypot(x-f.x,z-f.z)>1.0&&planFriend(f,{x,z}))break;}f.wait=2.5+f.index*.33;}
  if(!active&&f.path.length){const p=f.path[0],dx=p.x-f.x,dz=p.z-f.z,dist=Math.hypot(dx,dz);if(dist<.1){f.path.shift();if(!f.path.length)f.wait=1.8+f.index*.25;}else{const amount=Math.min(dist,dt*(f.request?1.0:.65)),x=f.x+dx/dist*amount,z=f.z+dz/dist*amount;if(friendClear(f,x,z)){f.x=x;f.z=z;walking=true;aim=Math.atan2(-dx,-dz);}else{f.path=[];f.wait=.5+f.index*.13;}}}
  if(!walking&&hall&&d<3.4)aim=Math.atan2(f.x-position.x,f.z-position.z);
  const delta=Math.atan2(Math.sin(aim-f.o.rotation.y),Math.cos(aim-f.o.rotation.y));f.o.rotation.y+=delta*(1-Math.exp(-dt*5));f.o.position.set(f.x,0,f.z);f.rig.animate(dt,{moving:walking});if(f.marker){f.marker.x=f.x;f.marker.z=f.z;f.marker.y=(f.id==="toottoot"?.94:1.42);}}
}
function frame(now){frameId=requestAnimationFrame(frame);F.advance(now,last,step);last=now;renderer.render(scene,camera);}
function step(dt){time+=dt;if(sailing&&voyage){let age=time-voyage.start,d=age*4.2;boatGroup.position.z=-d;if(hubExplorer){hubExplorer.root.visible=!hubFirstPerson;hubExplorer.root.position.set(2.5,0,-19-d);hubExplorer.root.rotation.y=0;hubExplorer.animate(dt,{moving:false});}camera.position.set(2.5,hubFirstPerson?1.65:2.65,-19.0-d+(hubFirstPerson?0:2.5));camera.lookAt(2.5,.92,-29-d);if(age>1.65){if(!voyage.done){voyage.done=true;location.href=voyage.dest;}return;}return;}
 if(waterTex)waterTex.offset.y=Math.sin(time*.13)*.012;
 if(!paused){
 let dx=0,dz=0,speed=2.65;let turn=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),go=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0);
 if(lookDrag){[yaw,pitch]=lookDrag.step(dt,yaw,pitch);}
 if(turn||go){const v=window.EzraViewV17.vector(yaw,turn,go);dx=v.x;dz=v.z;route=[];arrival=null;} else if(route.length){let p=route[0],x=p.x-position.x,z=p.z-position.z,d=Math.hypot(x,z);if(d<.13){route.shift();if(!route.length){let f=arrival;arrival=null;f?.();}}else{dx=x/d;dz=z/d;let a=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw));yaw+=clamp(delta,-dt*3.3,dt*3.3);speed=Math.min(speed,d/dt);}}
 let priorX=position.x,priorZ=position.z;if(dx||dz){gesture=null;let len=Math.hypot(dx,dz);if(len>1){dx/=len;dz/=len;}move(dx*speed,dz*speed,dt);}updateLocation();
 if(hubExplorer){hubExplorer.root.visible=!hubFirstPerson;hubExplorer.root.position.set(position.x,0,position.z);if(playerShadow){playerShadow.visible=!hubFirstPerson;playerShadow.position.x=position.x;playerShadow.position.z=position.z;}let walked=Math.hypot(position.x-priorX,position.z-priorZ)>.001,face=walked?Math.atan2(priorX-position.x,priorZ-position.z):yaw,delta=Math.atan2(Math.sin(face-hubExplorer.root.rotation.y),Math.cos(face-hubExplorer.root.rotation.y));hubExplorer.root.rotation.y+=delta*(1-Math.exp(-dt*10));hubExplorer.animate(dt,{moving:walked,phase:time*8});}
 if(gesture){gesture.left-=dt;if(gesture.left<=0)gesture=null;}
 stepFriends(dt);
 for(let f of aquariumFish){f.o.position.x=f.x+Math.sin(time*.9+f.phase)*.40;f.o.position.y=f.y+Math.sin(time*.8+f.phase)*.07;f.o.rotation.y=Math.cos(time*.9+f.phase)>0?-Math.PI/2:Math.PI/2;}
 updateHubCamera(dt);updateMarkers();
 }
}
function resize(){if(!renderer)return;renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<.8?64:60;camera.updateProjectionMatrix();}
function start(){try{if(!T)throw Error("3D engine missing");renderer=F.renderer("clubhouse",{canvas});build();available=true;resize();reset();cameraLabel();$("hubFallback").hidden=true;last=performance.now();frame(last);}catch(e){console.warn("Clubhouse 3D fallback",e);available=false;canvas.hidden=true;root.classList.add("fallback");note("3D is unavailable on this device. Choose Friends or Sail away.");$("hubSail").textContent="🛶 Sail away";}}
for(const b of document.querySelectorAll("[data-move]")){let k=b.dataset.move;const stop=e=>{keys[k]=false;b.classList.remove("held");};b.addEventListener("pointerdown",e=>{if(paused||sailing)return;e.preventDefault();route=[];arrival=null;keys[k]=true;b.classList.add("held");try{b.setPointerCapture(e.pointerId)}catch(_){}});for(const ev of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(ev,stop);b.addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();keys[k]=true;}});b.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();keys[k]=false;}});}
lookDrag=window.EzraViewV17.drag(canvas,()=>!paused&&!sailing);
let friendTouch=null;canvas.addEventListener("pointerdown",e=>{if(!paused&&!sailing)friendTouch={x:e.clientX,y:e.clientY,id:e.pointerId};});canvas.addEventListener("pointerup",e=>{const t=friendTouch;friendTouch=null;if(!t||t.id!==e.pointerId||Math.hypot(e.clientX-t.x,e.clientY-t.y)>9||paused||sailing)return;const b=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera);const hits=ray.intersectObjects(friendSprites.filter(f=>Math.hypot(f.x-position.x,f.z-position.z)<5).map(f=>f.o),true);if(hits.length){const hit=hits[0];const f=friendSprites.find(f=>{let o=hit.object;while(o){if(o===f.o)return true;o=o.parent;}return false;});if(f){openPanel("friends");friends.hello(f.id);}}});canvas.addEventListener("pointercancel",()=>friendTouch=null);
window.addEventListener("resize",resize);window.addEventListener("blur",()=>{finger=null;keys={}});window.addEventListener("keydown",e=>{if(!paused&&["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyA","KeyS","KeyD"].includes(e.code)){e.preventDefault();keys[e.code]=true;}});window.addEventListener("keyup",e=>keys[e.code]=false);
window.addEventListener("pageshow",e=>{if(e.persisted){if(available)reset();else drawer.hidden=true;club.render();refreshPictures();refreshUpgrades();}});document.addEventListener("visibilitychange",()=>{if(document.hidden){finger=null;keys={};}});
window.addEventListener("storage",e=>{if(e.key==="ezraNature.v1"||e.key==="ezraClubhouse.upgrades.v1")refreshUpgrades();});
window.EzraHub.test={walkable,pathTo,travel,reset,jumpRoom,stepFriends,scene:()=>scene,get friends(){return friendSprites.map(f=>({id:f.id,x:f.x,z:f.z,request:f.request,route:f.path.length,model:f.o.userData.modelState}))},get upgrades(){return Object.fromEntries(Object.entries(upgradeGroups).map(([id,g])=>[id,g.visible]))},get yaw(){return yaw},get pitch(){return pitch},get camera(){return camera?.position.toArray()},get first(){return hubFirstPerson}};
start();
})();
