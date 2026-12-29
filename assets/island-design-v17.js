/* Ten authored landmarks and scene art. The photos are distant vista layers and
   collectible postcards; the walkable ground, paths and features remain 3D. */
(()=>{"use strict";
const data=[
 ["Butterfly Garden","A flower-filled garden gives butterflies and bees food and safe places to rest.","🦋",[-8,12],[-13,14],["#fff2d1","#a2c4ab","#d4a96e"],"meadow"],
 ["Ranger's Hideaway","Woodland animals use trees, logs and leaf litter for food and shelter.","🦌",[-14,9],[-20,5],["#f4e0b0","#a6b3a1","#8d9f7d"],"woodland"],
 ["Dinosaur Research Camp","Paleontologists study fossil bones and footprints to learn about past life.","🦕",[11,4],[10,-3],["#ffe5b5","#8ead99","#a8a68b"],"dino"],
 ["Farm Nursery","Baby farm animals depend on clean water, food, rest and safe shelter.","🐄",[-9,12],[-19,13],["#fff1cf","#b1bea1","#d7b57d"],"farm"],
 ["River Lookout","Freshwater rivers support fish, turtles and the plants growing along their banks.","🎣",[-5,9],[1,8],["#e6f4e1","#9abac4","#adbbad"],"river"],
 ["Featherfall Lookout","Birds have special adaptations for flying, feeding and building nests.","🦅",[6,10],[13,12],["#edf1f1","#93b2c3","#a5b4a5"],"pine"],
 ["Tidepool Station","Tidepools shelter little marine animals between the changing tides.","🐚",[-13,5],[-8,11],["#fff4d4","#a6d5d0","#d6c1a0"],"coral"],
 ["Red Rock Overlook","Wind and water slowly shape sandstone into arches and canyons.","🏜️",[-5,6],[1,12],["#ffe2ad","#c4ae97","#c49d72"],"desert"],
 ["Rainforest Field Station","Rainforest layers provide different habitats, from the forest floor to the canopy.","🌿",[-10,14],[-3,13],["#e1edc3","#8faf98","#9db69a"],"jungle"],
 ["Fossil Discovery Lodge","Fossils are preserved traces of ancient living things in rock.","🦴",[6,9],[11,2],["#f0f5ff","#b1c4cf","#a5b2b7"],"fossil"]
].map((r,i)=>({id:"landmark-"+i,name:r[0],fact:r[1],icon:r[2],visit:r[3],site:r[4],light:r[5],theme:r[6],atlas:i<6?"island-vistas-a.png":"island-vistas-b.png",index:i<6?i:i-6,cols:i<6?3:2,rows:2}));
data[7].atlas="frontier-canyon-v17.png";data[7].index=0;data[7].cols=data[7].rows=1;
data.push({id:"landmark-10",name:"City Science Plaza",fact:"Cities can save energy, keep roads safe and create green spaces for wildlife.",icon:"🏙️",visit:[0,5],site:[0,-4],light:["#fff0d6","#a4b4bd","#d5c1ad"],theme:"city",atlas:"city-stations-v17.png",index:3,cols:2,rows:2});
const D=window.EzraWorldData;if(D)D.zones.forEach((z,i)=>z.landmark=data[i]);
function atlasStyle(i){let q=data[i];return "background-image:url(assets/"+q.atlas+");background-size:"+(q.cols*100)+"% "+(q.rows*100)+"%;background-position:"+((q.index%q.cols)*100/Math.max(1,q.cols-1))+"% "+(Math.floor(q.index/q.cols)*100/Math.max(1,q.rows-1))+"%";}
const book=new WeakMap();
function resources(T){
 let m=book.get(T);if(m)return m;let geo={box:new T.BoxGeometry(1,1,1),sphere:new T.SphereGeometry(1,12,9),cyl:new T.CylinderGeometry(1,1,1,12),cone:new T.CylinderGeometry(0,1,1,10)},mats=new Map(),maps={};m={geo,mats,maps};book.set(T,m);
 const init=(key,color)=>{let cv=document.createElement("canvas");cv.width=cv.height=512;let c=cv.getContext("2d");c.fillStyle=color;c.fillRect(0,0,512,512);let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=1000;t.repeat.set(1.35,1.35);maps[key]=t;};init("wood","#dfc49c");init("rock","#c8c2b8");
 if(typeof Image!=="undefined"){let im=new Image();im.onload=()=>{for(let [key,index] of [["wood",0],["rock",2]]){let t=maps[key],c=t.image.getContext("2d"),w=im.width/2,h=im.height/2;c.drawImage(im,(index%2)*w,Math.floor(index/2)*h,w,h,0,0,512,512);t.needsUpdate=true;}};im.src="assets/clubhouse-materials.png";}
 return m;
}
function vista(T,zone,group,spawn){
 let q=data[zone],cv=document.createElement("canvas");cv.width=1024;cv.height=512;let ctx=cv.getContext("2d");if(!ctx)return;
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearFilter;
 let im=new Image();im.onload=()=>{let sw=im.width/q.cols,sh=im.height/q.rows;ctx.clearRect(0,0,1024,512);ctx.drawImage(im,(q.index%q.cols)*sw,Math.floor(q.index/q.cols)*sh,sw,sh,0,0,1024,512);
  ctx.globalCompositeOperation="destination-in";let gx=ctx.createLinearGradient(0,0,1024,0);gx.addColorStop(0,"rgba(255,255,255,0)");gx.addColorStop(.13,"rgba(255,255,255,1)");gx.addColorStop(.87,"rgba(255,255,255,1)");gx.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=gx;ctx.fillRect(0,0,1024,512);
  let gy=ctx.createLinearGradient(0,0,0,512);gy.addColorStop(0,"rgba(255,255,255,0)");gy.addColorStop(.20,"rgba(255,255,255,.95)");gy.addColorStop(.83,"rgba(255,255,255,.98)");gy.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=gy;ctx.fillRect(0,0,1024,512);ctx.globalCompositeOperation="source-over";t.needsUpdate=true;};im.src="assets/"+q.atlas;
 let p=[],uv=[],ix=[],n=34,R=102,yaw=spawn[2]||0,span=2.08;
 // Distant curved scenic panorama beyond the playable shoreline, blended into the sky.
 for(let j=0;j<=1;j++)for(let i=0;i<=n;i++){let a=yaw+(i/n-.5)*span;p.push(-Math.sin(a)*R,j?45:-8,-Math.cos(a)*R);uv.push(1-i/n,j);}
 for(let i=0;i<n;i++){let a=i,b=i+1,c=i+n+1,d=i+n+2;ix.push(a,b,c,b,d,c);}let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();let o=new T.Mesh(g,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:2,opacity:.91}));o.renderOrder=-5;group.add(o);
 return o;
}
function build(T,zone,world,height,walkable,pathDist){
 let q=data[zone],r=resources(T),g=new T.Group();world.add(g);
 const {geo,mats,maps}=r, site=q.site,x0=site[0],z0=site[1];let rng=(seed=>()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296)(1283+zone*531);
 const base=height(x0,z0),colliders=[];
 function mat(c,map=""){let k=c+map;if(!mats.has(k))mats.set(k,window.EzraFoundation.surface({color:c,map:maps[map]||null}));return mats.get(k);}
 function add(type,c,x,y,z,sx,sy,sz,map=""){let o=new T.Mesh(geo[type],mat(c,map));o.position.set(x0+x,base+y,z0+z);o.scale.set(sx,sy,sz);g.add(o);return o;}
 const box=(c,x,y,z,w,h,d,map="wood")=>add("box",c,x,y,z,w,h,d,map),ell=(c,x,y,z,a,b,d,map="")=>add("sphere",c,x,y,z,a,b,d,map),cyl=(c,x,y,z,a,b,map="")=>add("cyl",c,x,y,z,a,b,a,map);
 function post(x,z,h=2.4,c="#9e7658"){let y=height(x0+x,z0+z)-base;box(c,x,y+h/2,z,.18,h,.18);}
 function bar(c,a,b,rad=.06,map="wood"){let P=new T.Vector3(x0+a[0],base+a[1],z0+a[2]),Q=new T.Vector3(x0+b[0],base+b[1],z0+b[2]),v=Q.clone().sub(P);let o=new T.Mesh(geo.cyl,mat(c,map));o.position.copy(P).add(Q).multiplyScalar(.5);o.scale.set(rad,v.length(),rad);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());g.add(o);return o;}
 function stone(x,y,z,a,b,d,c="#b4a99a"){let o=ell(c,x,y,z,a,b,d,"rock");o.rotation.set(.15+x*.13,z*.2,.09);return o;}
 function sign(text,x,y,z,w=2.7){let cv=document.createElement("canvas");cv.width=512;cv.height=160;let c=cv.getContext("2d");c.fillStyle="#36574a";c.fillRect(0,0,512,160);c.strokeStyle="#eacf94";c.lineWidth=8;c.strokeRect(13,13,486,134);c.fillStyle="#fff5d9";c.font="bold 38px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(text,256,80,472);let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;let o=new T.Mesh(new T.BoxGeometry(w,.61,.065),window.EzraFoundation.surface({map:t,color:"#fff"}));o.position.set(x0+x,base+y,z0+z);g.add(o);return o;}
 function flower(x,z,h=.6){let yy=height(x0+x,z0+z)-base;bar("#63834b",[x,yy,z],[x,yy+h,z],.025,"");for(let i=0;i<5;i++){let a=i*Math.PI*2/5;ell(["#eac173","#d99ba0","#f0ead8","#a7a6d4"][Math.floor(rng()*4)],x+Math.cos(a)*.12,yy+h,z+Math.sin(a)*.12,.095,.04,.075);}ell("#deb05e",x,yy+h+.035,z,.055,.047,.055);}
 function bench(x,z,c="#b08d64"){let y=height(x0+x,z0+z)-base;box(c,x,y+.44,z,1.6,.12,.45);for(let d of [-.6,.6])box("#7d674e",x+d,y+.20,z,.13,.45,.35);box(c,x,y+.84,z+.20,1.6,.39,.11);for(let d of [-.6,.6])box("#7d674e",x+d,y+.61,z+.23,.10,.60,.10);}
 function canopy(c="#a69267",w=3.2,d=2.4){for(let x of [-w/2,w/2])for(let z of [-d/2,d/2])post(x,z,2.6);box(c,0,2.57,0,w+.40,.18,d+.37);for(let j=-1;j<=1;j++)box("#a18560",j*w/3,2.69,0,.12,.14,d+.54);}
 function plankDeck(w,d,x=0,z=0,y=.13){box("#b3936f",x,y,z,w,.20,d);for(let j=0;j<Math.floor(d/.25);j++)box("#7c6248",x,y+.105,z-d/2+j*.25+.1,w,.012,.025,"");for(let a of [-w/2+.12,w/2-.12])for(let b of [-d/2+.13,d/2-.13])box("#735b41",x+a,y-.45,z+b,.16,1.1,.16);}
 function rail(x,y,z,w,d){for(let a of [-w/2,w/2])for(let b of [-d/2,d/2])box("#b49c78",x+a,y+.45,z+b,.12,.94,.12);for(let a of [-w/2,w/2])box("#c6b399",x+a,y+.9,z,.10,.09,d);box("#c6b399",x,y+.9,z-d/2,w,.09,.10);}
 function shelter(c="#a78965",w=3.4,d=2.8,color="#8d634c"){box(c,0,1.12,.02,w,2.23,d);for(let s of [-1,1]){let roof=box(color,s*w/4,2.56,0,w*.60,.16,d+.55,"");roof.rotation.z=-s*.40;}box("#695647",0,.98,-d/2-.025,.84,1.93,.08);for(let x of [-w*.28,w*.28]){box("#d9d8ba",x,1.52,-d/2-.05,.61,.59,.10,"");box("#7f6447",x,1.52,-d/2-.12,.055,.59,.04,"");box("#7f6447",x,1.52,-d/2-.12,.61,.055,.04,"");}colliders.push([x0-w*.5-.12,z0-d*.5-.12,x0+w*.5+.12,z0+d*.5+.12]);}
 switch(zone){
 case 0:
  canopy("#c9b08c",3.8,2.7);for(let x of [-1.9,1.9]){for(let j=0;j<4;j++)box("#a78f69",x,1.0+j*.30,0,.09,.06,2.7);for(let k=0;k<9;k++)flower(x+(rng()-.5)*1.3,(rng()-.5)*3.6,.40+rng()*.5);}
  for(let j=0;j<28;j++)flower((rng()-.5)*6.5,2+rng()*2.2,.25+rng()*.45);bench(.0,1.3);sign(q.name,0,2.19,-1.56,3.3);break;
 case 1:
  shelter("#967a5b",3.5,3.2,"#4e6b5c");plankDeck(4.4,1.35,0,-2.09,.18);rail(0,.16,-2.1,4.25,1.2);
  for(let j=0;j<3;j++){let x=-3.0+j*2.9,z=2.1;post(x,z,2.5);box("#b18e59",x,2.34,z,.65,.73,.56);box("#594f3b",x,2.37,z-.3,.16,.18,.02,"");let o=box("#755e48",x,2.80,z,.82,.12,.73);o.rotation.z=.1;}
  for(let j=0;j<5;j++)stone(-2.6+j*.9,.12,3.1,.47,.28,.37,"#839185");sign(q.name,0,2.12,-2.25,3.1);break;
 case 2:
  canopy("#a8aa8a",3.7,3.5);box("#8a7154",0,.60,.2,2.7,1.1,1.7);box("#dfcda4",0,1.2,.2,2.9,.13,1.8);
  for(let j=0;j<7;j++){let a=j*.63;bar("#eadbb8",[-1.1+j*.32,1.32,.27],[-.93+j*.32,1.55+Math.sin(a)*.14,.72],.055,"");}
  for(let j=0;j<8;j++){let x=-3.0+j*.72,zz=2.35;stone(x,.20,zz,.36,.31,.34,"#afa38b");}
  for(let j=0;j<9;j++){let x=2.8+Math.sin(j*.6)*.5,z=-2+j*.43;bar("#ded2b4",[x,.05,z],[x,.85+Math.sin(j*.55)*.3,z],.08,"");}
  sign(q.name,0,2.17,-1.9,3.4);break;
 case 3:
  shelter("#b57954",3.5,2.8,"#8b5944");cyl("#b4b4a2",2.7,1.45,0,.72,2.9,"");let roof=add("cone","#6b7165",2.7,3.04,0,.81,.77,.81); 
  for(let j=0;j<7;j++){let x=-3.5+j*1.1,z=3;post(x,z,.95,"#e0c9a4");if(j<6)for(let y of [.35,.73])bar("#d9c19a",[x,y,z],[x+1.1,y,z],.055);}
  for(let j=0;j<4;j++){let a=cyl("#dbb56b",2.5+j*.13,.52,2.7+j*.2,.50,.71,"");a.rotation.z=Math.PI/2;}
  box("#b1936e",-2.9,.4,-.5,1.6,.48,.62);box("#577c77",-2.9,.65,-.5,1.42,.045,.47,"");sign(q.name,0,2.1,-1.48,3.3);break;
 case 4:
  plankDeck(3.4,4.0,0,0,.50);rail(0,.52,0,3.2,3.75);bench(1.25,0);for(let i=0;i<7;i++)stone((rng()-.5)*6,.18,2.5+rng(),.5,.3,.55,"#a9b1a6");
  for(let j=0;j<5;j++){let x=-2.7+j*1.25,z=-2.5;post(x,z,1.2);bar("#c6b28d",[x,.85,z],[x+1.1,.85,z],.05);}
  sign(q.name,0,1.75,-2.15,3.3);break;
 case 5:
  for(let x of [-1.5,1.5])for(let z of [-1.35,1.35])post(x,z,4.0,"#9a775a");
  box("#c1a47d",0,2.72,0,3.45,.19,3.15);rail(0,2.8,0,3.22,2.95);box("#6e8678",0,4.06,0,3.56,.20,3.30,"");
  for(let j=0;j<10;j++)box("#c4a57c",1.7,.23+j*.253,1.45+j*.027,.59,.12,.23);
  for(let j=0;j<4;j++){let x=-3.1+j*1.7,z=2.7;post(x,z,2.1);box("#b99a73",x,2.05,z,.43,.49,.37);ell("#493f36",x,2.08,z-.2,.095,.095,.02);}
  sign(q.name,0,2.05,-1.43,3.3);break;
 case 6:
  canopy("#e2d2ae",3.8,3.0);plankDeck(4.0,3.4,0,0,.25);box("#dbb783",0,.70,.25,2.7,.80,1.3);box("#e1ddca",0,1.14,.25,2.8,.12,1.38,"");
  for(let j=0;j<9;j++){let x=-1.2+(j%5)*.52,z=.25+Math.floor(j/5)*.41;ell(["#d79c91","#c3b2d5","#f0d7a2"][j%3],x,1.26,z,.13,.1,.13);if(j%2===0)bar("#d2978a",[x,1.18,z],[x+.11,1.42,z],.044,"");}
  for(let j=0;j<8;j++){let a=j*Math.PI/4;stone(3.4+Math.cos(a)*1.0,.15,Math.sin(a)*1.15,.42,.23,.32,"#c4be9c");}
  sign(q.name,0,2.15,-1.63,3.2);break;
 case 7:
  for(let s of [-1,1])for(let j=0;j<6;j++){let x=s*(2.38-j*.25),y=.45+j*.72;stone(x,y,0,.86-j*.04,.52,.98,["#bd8158","#c8956c","#d0a67c"][j%3]);}stone(0,4.4,0,1.23,.48,1.06,"#c58b62");
  for(let j=0;j<9;j++)stone((rng()-.5)*7.7,.25+rng()*.2,2.4+rng()*2,.38+rng()*.46,.25+rng()*.25,.45,"#c8966a");
  bench(.2,2.3,"#c4a17d");sign(q.name,0,1.8,-.9,3.4);break;
 case 8:
  canopy("#6c8f6b",3.9,3.0);rail(0,.17,0,3.8,2.9);plankDeck(3.9,3.0,0,0,.16);for(let x of [-1.9,1.9])for(let j=0;j<6;j++){bar("#507d51",[x,2.55-j*.25,-1.3+j*.07],[x+.25*Math.sin(j),2.3-j*.25,-1.3+j*.07],.07,"");}
  for(let j=0;j<10;j++)flower((rng()-.5)*5,2.0+rng()*2.4,.4+rng()*.6);
  for(let j=0;j<7;j++){let zz=-3.35+j*.85,xx=3.2+Math.sin(j*.64)*.30;stone(xx,.46+Math.sin(j*.5)*.2,zz,.65,.45,.7,"#819b87");}
  sign(q.name,0,2.2,-1.7,3.5);break;
 case 10:
  box("#536d79",0,.21,0,5.4,.4,4.6,"");box("#527f8e",0,1.3,-.9,3.5,1.6,.25,"");sign(q.name,0,2.3,-.75,3.6);bench(-1.4,1.5,"#b3c7cc");bench(1.4,1.5,"#b3c7cc");break;
 case 9:
  shelter("#a39d8c",3.6,3.1,"#788891");box("#dbe5e5",0,2.83,.0,3.9,.11,3.65,"");plankDeck(4.4,1.2,0,-2.05,.19);
  for(let j=0;j<6;j++){let x=-2.9+j*1.1,z=2.6;stone(x,.25,z,.55,.36,.60,"#b2bec0");ell("#edf4ed",x,.58,z,.51,.09,.55);}
  for(let j=0;j<15;j++){let a=j*.58,r=.47-.026*j;stone(2.75+Math.cos(a)*r,.74+Math.sin(a)*r,1.25,.055,.054,.05,"#e2cfad");}
  sign(q.name,0,2.16,-2.15,3.5);break;
 }
 // Merge static props by material (preserve UV and transformed normals), keeping the authored terrain fast on phones.
 g.updateMatrixWorld(true);let buckets=new Map();for(let o of [...g.children]){if(!o.isMesh||!o.geometry.attributes.uv)continue;let arr=buckets.get(o.material)||[];arr.push(o);buckets.set(o.material,arr);}
 for(let [m,objs] of buckets){if(objs.length<3)continue;let p=[],n=[],u=[],ix=[];for(let o of objs){let gg=o.geometry,pa=gg.attributes.position,no=gg.attributes.normal,uv=gg.attributes.uv,e=o.matrixWorld.elements,offset=p.length/3;
  let A=[e[0],e[1],e[2]],B=[e[4],e[5],e[6]],C=[e[8],e[9],e[10]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],U=cross(B,C),V=cross(C,A),W=cross(A,B);
  for(let j=0;j<pa.count;j++){let x=pa.getX(j),y=pa.getY(j),z=pa.getZ(j);p.push(A[0]*x+B[0]*y+C[0]*z+e[12],A[1]*x+B[1]*y+C[1]*z+e[13],A[2]*x+B[2]*y+C[2]*z+e[14]);x=no.getX(j);y=no.getY(j);z=no.getZ(j);let v=[U[0]*x+V[0]*y+W[0]*z,U[1]*x+V[1]*y+W[1]*z,U[2]*x+V[2]*y+W[2]*z],len=Math.hypot(...v)||1;n.push(...v.map(k=>k/len));u.push(uv.getX(j),uv.getY(j));}
  if(gg.index)for(let j=0;j<gg.index.count;j++)ix.push(offset+gg.index.getX(j));else for(let j=0;j<pa.count;j++)ix.push(offset+j);g.remove(o);}
  let geom=new T.BufferGeometry();geom.setAttribute("position",new T.Float32BufferAttribute(p,3));geom.setAttribute("normal",new T.Float32BufferAttribute(n,3));geom.setAttribute("uv",new T.Float32BufferAttribute(u,2));geom.setIndex(ix);geom.computeBoundingSphere();g.add(new T.Mesh(geom,m));
 }
 return {group:g,visit:q.visit,colliders};
}
window.EzraIslandDesign={data,atlasStyle,vista,build};
})();
