/* Original articulated characters for EzraWorld. No external models or services.
   Models use a shared lightweight mesh palette, articulated limbs, procedural
   fabric, sculpted hair and plush detailing. Forward direction is -Z. */
(()=>{"use strict";
const caches=new WeakMap();
function lib(T){
 let old=caches.get(T);if(old)return old;
 const geo={sphere:new T.SphereGeometry(1,16,12),small:new T.SphereGeometry(1,10,8),box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,14),cone:new T.CylinderGeometry(0,1,1,12)};
 const mats=new Map(),texs=new Map();
 function grain(kind){
  if(texs.has(kind))return texs.get(kind);let canvas=document.createElement("canvas");canvas.width=canvas.height=128;let c=canvas.getContext("2d");if(!c)return null;
  c.fillStyle="#e6e2d9";c.fillRect(0,0,128,128);let r=(seed=>()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296)(813+(kind==="fur"?8:kind==="scale"?19:0));
  if(kind==="fabric"){for(let i=0;i<128;i+=2){c.fillStyle=i%4?"#c6c5bf":"#f4f2e8";c.fillRect(i,0,1,128);c.fillStyle="#c7c7c32a";c.fillRect(0,i,128,1);}}
  else if(kind==="scale"){c.fillStyle="#dadfd1";c.fillRect(0,0,128,128);for(let y=0;y<128;y+=9)for(let x=0;x<128;x+=10){c.fillStyle=r()>.5?"#b8c0b1":"#e5e7df";c.beginPath();c.ellipse(x+(y%2)*5,y,4.5,4.1,0,0,Math.PI*2);c.fill();}}
  else if(kind==="fur"){for(let i=0;i<1550;i++){let x=r()*128,y=r()*128;c.strokeStyle=r()>.5?"#fff8ed65":"#b6aca43a";c.lineWidth=.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+r()*2-1,y+2+r()*3);c.stroke();}}
  else if(kind==="leather"){for(let i=0;i<1900;i++){c.fillStyle=r()>.5?"#f8eee726":"#a6968730";c.fillRect(r()*128,r()*128,.7,.7);}}
  let t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=1000;t.repeat.set(1.5,1.5);t.minFilter=T.LinearFilter;texs.set(kind,t);return t;
 }
 function material(color,kind="",unique=false){let k=color+":"+kind;if(!unique&&mats.has(k))return mats.get(k);let m=new (T.MeshStandardMaterial||T.MeshLambertMaterial)({color,map:kind?grain(kind):null});if(!unique)mats.set(k,m);return m;}
 function group(parent,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);parent?.add(g);return g;}
 function add(parent,shape,color,x,y,z,sx,sy,sz,kind="",unique=false){let m=new T.Mesh(geo[shape]||geo.sphere,typeof color==="string"?material(color,kind,unique):color);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
 function ell(parent,color,x,y,z,sx,sy,sz,kind="",unique=false){return add(parent,"sphere",color,x,y,z,sx,sy,sz,kind,unique);}
 function bar(parent,color,a,b,r,kind="",r2=r){let p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);let m=add(parent,"cyl",color,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,r,v.length(),r2,kind);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;}
 function label(parent,text,color,x,y,z,w,h){let c=document.createElement("canvas");c.width=256;c.height=128;let ctx=c.getContext("2d");ctx.clearRect(0,0,256,128);ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 40px sans-serif";ctx.fillStyle=color;ctx.fillText(text,128,64,246);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(geo.box,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.position.set(x,y,z);m.scale.set(w,h,.003);parent.add(m);return m;}
 function faceEyes(head,x,y,z,s,iris="#332b25",round=false){let result=[];for(let side of [-1,1]){let e=group(head,side*x,y,z);ell(e,"#fffdf6",0,0,0,s*(round?.92:.78),s,s*.52);ell(e,iris,0,-s*.03,-s*.43,s*.48,s*.61,s*.25);ell(e,"#161f21",0,-s*.03,-s*.60,s*.28,s*.43,s*.14);ell(e,"#fffdfa",-s*.12,s*.17,-s*.72,s*.15,s*.17,s*.08);result.push(e);}return result;}
 function mouth(head,y,z,w,c="#965d50",bend=.018){let a=[-w/2,y+bend,z],b=[0,y,z-.007],d=[w/2,y+bend,z];bar(head,c,a,b,.008);bar(head,c,b,d,.008);}
 let api={T,geo,mats,material,group,add,ell,bar,label,faceEyes,mouth};caches.set(T,api);return api;
}
// Combine static details in each moving joint without combining the joint itself.
function compact(T,root){
 for(let child of [...root.children])if(child.isGroup)compact(T,child);
 const groups=new Map();for(let m of root.children)if(m.isMesh&&!m.children.length&&!m.material.transparent&&!Array.isArray(m.material)){let a=groups.get(m.material)||[];a.push(m);groups.set(m.material,a);}
 for(let [material,meshes] of groups){if(meshes.length<3)continue;let pos=[],norm=[],uv=[],indices=[],offset=0;
  for(let m of meshes){m.updateMatrix();let g=m.geometry.clone().applyMatrix4(m.matrix);for(let v of g.attributes.position.array)pos.push(v);for(let v of g.attributes.normal.array)norm.push(v);for(let v of g.attributes.uv.array)uv.push(v);if(g.index)for(let idx of g.index.array)indices.push(idx+offset);else for(let i=0;i<g.attributes.position.count;i++)indices.push(i+offset);offset+=g.attributes.position.count;g.dispose();root.remove(m);}
  let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(norm,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeBoundingSphere();root.add(new T.Mesh(g,material));
 }
}
function animateEyes(eyes,t,offset){let q=(t+offset)%4.9,blink=q<.13?Math.max(.12,Math.abs(q-.065)/.065):1;for(let e of eyes)e.scale.y=blink;}
function explorer(T){
 const {group,ell,add,bar,label,faceEyes,mouth,material}=lib(T),root=group(null),body=group(root,0,0,0),torso=group(body,0,1.04,0),head=group(body,0,1.468,-.015);
 const skin="#e8b599",skinShadow="#c78a72",hair="#826548",hairLight="#aa8966",hairDark="#69513d",shirt=material("#40423d","fabric",true),sleeve=material("#4f8c40","fabric",true),pants=material("#3e525a","fabric"),boot="#514739",sole="#3b3b35";
 // Continuous, rounded ring meshes instead of disconnected body ellipsoids.
 // Each ring: height, width radius, depth radius, optional forward/back offset.
 function ringMesh(parent,mat,rings,segments=32,warp=null){
  let p=[],uv=[],idx=[];
  for(let j=0;j<rings.length;j++){let [y,rx,rz,cz=0]=rings[j];
   for(let i=0;i<=segments;i++){let a=i/segments*Math.PI*2,x=rx*Math.sin(a),z=cz-rz*Math.cos(a),v=warp?warp(x,y,z,a,j):[x,y,z];p.push(...v);uv.push(i/segments,j/(rings.length-1));}
  }
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<segments;i++){let a=j*(segments+1)+i,b=a+segments+1;idx.push(a,b,a+1,b,b+1,a+1);}
  let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  let m=new T.Mesh(g,typeof mat==="string"?material(mat):mat);parent.add(m);return m;
 }
 const coat=[[-.29,.015,.015],[-.273,.194,.130],[-.235,.218,.143],[-.12,.221,.153],[.02,.222,.151],[.15,.225,.149],[.24,.221,.142],[.30,.188,.12],[.344,.11,.09],[.352,.02,.02]];
 ringMesh(torso,shirt,coat);
 // Green collar, knitted ribs and a proper zip with woven pocket panels.
 ringMesh(torso,sleeve,[[.292,.095,.087],[.32,.112,.103],[.35,.109,.098],[.385,.10,.091],[.39,.09,.084]],24);
 ell(torso,"#bcb6a9",0,.302,-.098,.071,.055,.027,"fabric");
 for(let [y,col,th] of [[-.247,"#5a5a52",.030],[-.221,"#d5d1bf",.013],[-.266,"#799b57",.018]])ringMesh(torso,material(col,"fabric"),[[y-th/2,.215,.146],[y+th/2,.215,.146]],30);
 bar(torso,"#292b27",[0,-.23,-.148],[0,.32,-.125],.009);bar(torso,"#979b8b",[0,-.22,-.160],[0,.29,-.136],.003);
 for(let i=0;i<22;i++){let y=-.206+i*.021;bar(torso,"#b1b1a1",[-.005,y,-.162],[.005,y,-.162],.0023);}
 add(torso,"box","#adb0a2",0,.12,-.167,.014,.038,.012);
 for(let side of [-1,1]){
  let pocket=ell(torso,"#363a34",side*.125,-.113,-.137,.086,.083,.025,"fabric");pocket.rotation.z=-side*.12;
  bar(torso,"#8da36a",[side*.095,-.052,-.157],[side*.157,-.14,-.157],.007,"fabric");
  // Original nature badges, no brand marks.
  let patch=add(torso,"box","#bba47a",side*.115,.168,-.129,.081,.095,.019,"fabric");patch.rotation.z=side*.045;
  let inset=add(torso,"box","#567443",side*.115,.168,-.141,.066,.077,.009,"fabric");inset.rotation.z=side*.045;
  if(side<0){for(let j=0;j<3;j++){let tr=add(torso,"cone","#ced0a0",side*.115+(j-1)*.016,.167+(j%2)*.01,-.149,.012,.045,.003);}}else{let tr=add(torso,"cone","#d6c4a3",side*.115,.165,-.149,.026,.046,.005);}
 }
 ringMesh(body,skin,[[1.32,.06,.057],[1.38,.084,.071],[1.43,.08,.069],[1.48,.08,.065]],24);
 // Sculpted child head: jawline, cheeks, temples, forehead, crown, shaped nose and lips.
 const headRings=[[-.032,.014,.020,-.031],[-.017,.080,.073,-.056],[.012,.128,.112,-.037],[.046,.154,.134,-.027],[.082,.173,.146,-.02],[.123,.180,.154,-.012],[.165,.181,.165,-.008],[.205,.176,.169,-.002],[.245,.173,.168,.009],[.285,.165,.160,.014],[.325,.14,.141,.019],[.361,.101,.103,.02],[.380,.042,.05,.021],[.385,.005,.005,.021]];
 function sculpt(x,y,z,a){let f=Math.max(0,Math.cos(a));let n=.029*Math.exp(-Math.pow(x/.038,2)-Math.pow((y-.108)/.047,2));let bridge=.018*Math.exp(-Math.pow(x/.025,2)-Math.pow((y-.157)/.055,2));let cheek=.011*Math.exp(-Math.pow((Math.abs(x)-.107)/.042,2)-Math.pow((y-.084)/.045,2));let chin=.009*Math.exp(-Math.pow(x/.062,2)-Math.pow((y-.012)/.025,2));let socket=.012*Math.exp(-Math.pow((Math.abs(x)-.076)/.041,2)-Math.pow((y-.165)/.025,2));return [x,y,z-f*(n+bridge+cheek+chin-socket)];}
 const faceBase=ringMesh(head,skin,headRings,64,sculpt);
 for(let side of [-1,1]){ell(head,skin,side*.174,.135,.012,.033,.061,.036);ell(head,skinShadow,side*.191,.14,-.008,.013,.036,.015);ell(head,"#e6ac91",side*.188,.122,-.016,.014,.027,.011);}
 // Fallback eyes and expression; the generated game-face texture supplies the detailed face when loaded.
 const faceDetails=group(head);let eyes=faceEyes(faceDetails,.076,.164,-.166,.028,"#71929f");
 for(let side of [-1,1]){let brow=ell(faceDetails,hairDark,side*.075,.205,-.163,.042,.006,.008);brow.rotation.z=-side*.10;
 ell(faceDetails,skin,side*.076,.187,-.167,.037,.007,.010);
 ell(faceDetails,"#ba826e",side*.020,.090,-.188,.008,.004,.006);}
 ell(faceDetails,skin,0,.109,-.185,.029,.027,.026);
 mouth(faceDetails,.044,-.166,.091,"#996658",.010);ell(faceDetails,"#d6a18d",0,.033,-.171,.039,.007,.007);
 // Realistic short brown haircut: a close-fitting scalp cap, fine tapered strands along the hairline.
 let capPos=[],capUv=[],capIdx=[],N=64,M=22;
 const hairline=a=>.237+.047*Math.max(0,Math.cos(a))-.097*Math.max(0,-Math.cos(a))+.006*Math.sin(5*a)+.004*Math.sin(11*a);
 function scalp(a,t){
  const low=hairline(a),y=low+(.408-low)*t;let yy=Math.min(y,.385),j=1;while(j<headRings.length-1&&headRings[j][0]<yy)j++;
  let l=headRings[j-1],u=headRings[j],f=(yy-l[0])/(u[0]-l[0]),lerp=k=>l[k]+(u[k]-l[k])*f;
  let lift=.013+Math.sin(a*5+t*7)*.004+Math.sin(a*11-t*5)*.0025;
  let taper=y>.385?Math.max(0,1-(y-.385)/.023):1;
  return [Math.sin(a)*(lerp(1)+lift)*taper,y,lerp(3)-Math.cos(a)*(lerp(2)+lift)*taper];
 }
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){let a=i/N*Math.PI*2;capPos.push(...scalp(a,j/M));capUv.push(i/N,j/M);}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;capIdx.push(a,b,a+1,b,b+1,a+1);}
 let hg=new T.BufferGeometry();hg.setAttribute("position",new T.Float32BufferAttribute(capPos,3));hg.setAttribute("uv",new T.Float32BufferAttribute(capUv,2));hg.setIndex(capIdx);hg.computeVertexNormals();hg.computeBoundingSphere();// Painterly directional micro-strands on the scalp give a continuous surface (not polygon plugs).
 const hairCanvas=document.createElement("canvas");hairCanvas.width=hairCanvas.height=512;const hc=hairCanvas.getContext("2d");
 let hs=3413,hr=()=>((hs=(Math.imul(hs,1664525)+1013904223)>>>0)/4294967296);
 const hairGradient=hc.createLinearGradient(0,0,0,512);hairGradient.addColorStop(0,"#71583e");hairGradient.addColorStop(.6,"#886a4b");hairGradient.addColorStop(1,"#6f5137");hc.fillStyle=hairGradient;hc.fillRect(0,0,512,512);
 for(let i=0;i<23000;i++){let x=hr()*512,y=hr()*512,l=7+hr()*42;hc.strokeStyle=["#5e452d80","#a98b6378","#765636b0","#c5a57a45","#49351f55"][i%5];hc.lineWidth=.20+hr()*.7;hc.beginPath();hc.moveTo(x,y);hc.quadraticCurveTo(x+Math.sin(y*.012)*7,y-l*.5,x+Math.sin(y*.011+.4)*10,y-l);hc.stroke();}
 let htex=new T.CanvasTexture(hairCanvas);htex.colorSpace=T.SRGBColorSpace;htex.minFilter=T.LinearFilter;let hairMesh=new T.Mesh(hg,new (T.MeshStandardMaterial||T.MeshLambertMaterial)({color:"#ffffff",map:htex}));hairMesh.name="EzraHair";head.add(hairMesh);
 // Overlapping tapered sculpted locks, not an exposed scalp cap.
 const locks=group(head);
 for(let n=0;n<35;n++){let a=n*2.399963, t=.25+(n%7)*.092;let v=scalp(a,t),q=scalp(a+.12,Math.min(.91,t+.20));
  let mid=v.map((x,i)=>(x+q[i])/2);let outward=new T.Vector3(Math.sin(a),.4,-Math.cos(a)).normalize();let m=ell(locks,[hair,hairDark,"#8d6d4c","#967653"][n%4],mid[0]+outward.x*.003,mid[1]+outward.y*.003,mid[2]+outward.z*.003,.026,.051,.010);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(q[0]-v[0],q[1]-v[1],q[2]-v[2]).normalize());
 }

 // Texture is generated from the approved game design, not the family's original photos.
 // Loaded only as a front-projected game material; the animated mesh remains truly three-dimensional.
 let faceTextureCanvas=document.createElement("canvas");faceTextureCanvas.width=faceTextureCanvas.height=512;
 const faceCtx=faceTextureCanvas.getContext("2d"),faceTexture=new T.CanvasTexture(faceTextureCanvas);faceTexture.colorSpace=T.SRGBColorSpace;faceTexture.minFilter=T.LinearFilter;
 let faceMaterial=new (T.MeshStandardMaterial||T.MeshLambertMaterial)({color:"#ffffff",map:faceTexture,transparent:true,depthWrite:false});
 let fp=[],fu=[],fi=[],rows=headRings.length,cols=48;
 for(let j=0;j<rows;j++)for(let i=0;i<=cols;i++){let a=-Math.PI*.48+i/cols*Math.PI*.96,[y,rx,rz,cz=0]=headRings[j],x=rx*Math.sin(a),z=cz-rz*Math.cos(a),v=sculpt(x,y,z,a,j);v[0]*=1.002;v[2]-=.0017*Math.max(0,Math.cos(a));fp.push(...v);fu.push(.5+x/.60,(y+.032)/.417);}
 for(let j=0;j<rows-1;j++)for(let i=0;i<cols;i++){let a=j*(cols+1)+i,b=a+cols+1;fi.push(a,b,a+1,b,b+1,a+1);}
 let fg=new T.BufferGeometry();fg.setAttribute("position",new T.Float32BufferAttribute(fp,3));fg.setAttribute("uv",new T.Float32BufferAttribute(fu,2));fg.setIndex(fi);fg.computeVertexNormals();fg.computeBoundingSphere();let facePatch=new T.Mesh(fg,faceMaterial);facePatch.visible=false;head.add(facePatch);
 const lids=group(head);lids.visible=false;let lidParts=[];
 for(let side of [-1,1]){let lid=ell(lids,skin,side*.074,.157,-.147,.037,.014,.012);lidParts.push(lid);}
 if(faceCtx&&typeof Image!=="undefined"){let img=new Image();img.onload=()=>{try{
  faceCtx.clearRect(0,0,512,512);faceCtx.drawImage(img,0,0,512,512);
  // Feather the projected portrait into the skin mesh to avoid a visible face-mask boundary.
  faceCtx.save();faceCtx.globalCompositeOperation="destination-in";faceCtx.translate(256,273);faceCtx.scale(130,246);
  let fade=faceCtx.createRadialGradient(0,0,0,0,0,1);fade.addColorStop(0,"rgba(255,255,255,1)");fade.addColorStop(.72,"rgba(255,255,255,1)");fade.addColorStop(1,"rgba(255,255,255,0)");faceCtx.fillStyle=fade;faceCtx.fillRect(-2,-2,4,4);faceCtx.restore();
  faceTexture.needsUpdate=true;facePatch.visible=true;faceDetails.visible=false;
  // Front hair uses the same approved generated texture; sides and rear retain
  // their procedural directional strand texture. No family photograph is used.
  const src=document.createElement("canvas");src.width=src.height=512;const sc=src.getContext("2d");sc.drawImage(img,0,0,512,512);
  const photo=sc.getImageData(0,0,512,512).data,base=hc.getImageData(0,0,512,512),pixels=base.data;
  for(let py=0;py<512;py++)for(let px=0;px<512;px++){let a=px/511*Math.PI*2,t=1-py/511,c=Math.cos(a),mix=Math.min(1,Math.max(0,(c-.4)/.44))*Math.min(1,Math.max(0,(.985-t)/.105));if(mix<=0)continue;let [x,y]=scalp(a,t),sx=Math.max(0,Math.min(511,Math.round((.5+x/.60)*511))),sy=Math.max(0,Math.min(511,Math.round((1-(y+.032)/.417)*511))),i=(py*512+px)*4,k=(sy*512+sx)*4;let r=photo[k],g=photo[k+1],b=photo[k+2];
   // A warm skin pixel at the very fringe should retain the fine brown hair material.
   if(r>165&&r-g>28&&g-b>13&&r-b>47)mix*=.05;
   for(let ch=0;ch<3;ch++)pixels[i+ch]=Math.round(pixels[i+ch]*(1-mix)+photo[k+ch]*mix);
  }hc.putImageData(base,0,0);htex.needsUpdate=true;
 }catch(e){console.warn("Explorer face texture fallback",e)}};img.src="assets/ezra-explorer-face.png";}

 // A shaped canvas expedition backpack with straps, fabric piping, flaps and side pockets.
 let pack=group(torso,0,.055,.167),packmat=material("#a58c65","fabric",true);
 ringMesh(pack,packmat,[[-.254,.06,.02,.065],[-.222,.17,.084,.074],[-.125,.19,.111,.082],[.08,.19,.112,.082],[.19,.169,.10,.077],[.248,.115,.075,.06],[.258,.025,.02,.06]],32);
 ell(pack,"#bca47e",0,.13,.165,.177,.118,.044,"fabric");ell(pack,"#9b8059",0,-.11,.175,.146,.108,.050,"fabric");
 bar(pack,"#716049",[-.137,-.044,.207],[.137,-.044,.207],.007,"fabric");for(let x of [-.048,.048])bar(pack,"#776448",[x,.19,.193],[x,-.1,.224],.015,"fabric");
 add(pack,"box","#5f5648",0,.065,.219,.047,.033,.025);add(pack,"box","#b9aa8d",0,.065,.236,.025,.019,.005);
 for(let x of [-.151,.151]){bar(torso,"#8c7959",[x,.31,.119],[x*.92,.25,-.12],.016,"fabric",.010);bar(torso,"#8c7959",[x*.92,.25,-.12],[x*.90,-.2,-.159],.016,"fabric",.009);add(torso,"box","#645b4a",x*.90,-.11,-.185,.045,.052,.016);ell(pack,"#847658",x*1.25,-.12,.073,.062,.112,.070,"fabric");}
 bar(pack,"#776248",[-.065,.24,.105],[-.04,.285,.105],.011,"fabric");bar(pack,"#776248",[-.04,.285,.105],[.04,.285,.105],.011,"fabric");bar(pack,"#776248",[.04,.285,.105],[.065,.24,.105],.011,"fabric");
 // Articulated sleeves and trousers overlap at the joints, avoiding gaps during walking.
 let arms=[],legs=[],hands=[];
 for(let side of [-1,1]){
  let shoulder=group(torso,side*.218,.237,0);
  ringMesh(shoulder,sleeve,[[-.23,.063,.063],[-.195,.080,.076],[-.13,.083,.080],[-.05,.087,.086],[.001,.082,.08],[.031,.06,.06],[.061,.01,.012]],28);
  let elbow=group(shoulder,side*.024,-.18,0);ell(elbow,sleeve,0,-.008,0,.071,.063,.067);
  ringMesh(elbow,sleeve,[[-.21,.049,.05],[-.181,.055,.055],[-.125,.063,.065],[-.055,.070,.069],[.025,.069,.067]],24);
  for(let [y,c] of [[-.169,"#414942"],[-.184,"#ded7c5"],[-.197,"#708c51"]])ringMesh(elbow,material(c,"fabric"),[[y-.009,.055,.055],[y+.009,.055,.055]],24);
  let hand=group(elbow,0,-.207,-.006);
  ell(hand,skin,0,-.028,0,.046,.056,.035);
  for(let f=0;f<4;f++){let x=(f-1.5)*.020,l=.039-Math.abs(f-1.25)*.006;ell(hand,skin,x,-.062,-.004,.0105,l,.014);ell(hand,"#eec5aa",x,-.087,-.011,.007,.009,.005);}
  ell(hand,skin,-side*.042,-.029,-.008,.014,.035,.019);
  arms.push({s:side,shoulder,elbow});hands.push(hand);
  let hip=group(body,side*.112,.777,0);
  ringMesh(hip,pants,[[-.345,.081,.080],[-.29,.086,.092],[-.23,.093,.102],[-.12,.103,.113],[.005,.104,.116],[.06,.075,.092]],28);
  let cargo=ell(hip,"#56534c",side*.076,-.14,-.004,.043,.095,.078,"fabric");let flap=add(hip,"box","#77736a",side*.100,-.076,-.002,.035,.034,.114,"fabric");flap.rotation.x=.08;
  bar(hip,"#888176",[side*.090,-.04,.04],[side*.087,-.26,.038],.0032);
  let knee=group(hip,0,-.31,.005);ell(knee,pants,0,-.006,0,.084,.071,.083);
  ringMesh(knee,pants,[[-.274,.065,.066],[-.23,.075,.078],[-.205,.070,.079],[-.16,.079,.087],[-.10,.080,.085],[-.049,.087,.09],[.019,.081,.087]],28);
  for(let j=0;j<3;j++){let y=-.205+j*.027;let fold=ell(knee,"#6d6960",.006*side,y,-.060,.065,.011,.015,"fabric");fold.rotation.z=side*.08;}
  let shoe=group(knee,0,-.264,-.016);
  let bootGroup=group(shoe,0,-.052,-.049);bootGroup.rotation.x=Math.PI/2;
  ringMesh(bootGroup,material(boot,"leather"),[[-.156,.0001,.0001],[-.148,.053,.031],[-.119,.084,.043],[-.058,.086,.049],[.004,.075,.069],[.063,.075,.074],[.105,.056,.051],[.117,.0001,.0001]],24);
  let soleGroup=group(shoe,0,-.104,-.049);soleGroup.rotation.x=Math.PI/2;
  ringMesh(soleGroup,material(sole,"leather"),[[-.164,.0001,.0001],[-.152,.070,.019],[-.109,.09,.018],[-.04,.09,.018],[.06,.083,.018],[.11,.055,.015],[.124,.0001,.0001]],24);
  ell(shoe,"#756650",0,-.048,-.139,.077,.044,.049,"leather");
  for(let j=0;j<4;j++){bar(shoe,"#c3b393",[-.035,-.013,-.039-j*.023],[.035,-.013,-.039-j*.023],.005);}
  for(let j=0;j<5;j++)ell(shoe,"#827661",0,-.106,-.192+j*.044,.092,.014,.011);
  legs.push({s:side,hip,knee,shoe});
 }
 // Optional hat belongs to pets, not the explorer. His backpack stays equipped.
 const held=group(hands[1],0,-.015,-.047);let time=0,act="",actTime=0;
 function trigger(name){act=name;actTime=0;}
 function outfit(eq){shirt.color.set(eq?.skin==="sunny"?"#b69245":eq?.skin==="ocean"?"#347e94":"#40423d");sleeve.color.set(eq?.skin==="sunny"?"#d8bf79":eq?.skin==="ocean"?"#7daeae":"#4f8c40");packmat.color.set(eq?.backpack?"#b35e75":"#a58c65");}
 function animate(dt,opt={}){
  time+=dt;let walk=opt.moving&&!opt.ride&&!opt.mounted,phase=(opt.phase??time*8),swing=walk?Math.sin(phase):0;
  body.position.y=walk?Math.abs(swing)*.018:Math.sin(time*2)*.003;body.rotation.z=walk?Math.sin(phase)*.012:0;
  torso.rotation.x=walk?.06:0;head.rotation.y=opt.look||Math.sin(time*.8)*.018;head.rotation.x=0;
  for(let a of arms){a.shoulder.rotation.set(a.s*swing*.53,0,a.s*.075);a.elbow.rotation.x=-.13-Math.max(0,a.s*swing)*.21;}
  for(let l of legs){l.hip.rotation.x=-l.s*swing*.62;l.hip.rotation.z=0;l.knee.rotation.x=-Math.max(0,-l.s*swing)*.66;l.shoe.rotation.x=l.hip.rotation.x*.05;}
  if(opt.mounted){for(let l of legs){l.hip.rotation.x=-1.02;l.hip.rotation.z=l.s*.34;l.knee.rotation.x=.73;}for(let a of arms){a.shoulder.rotation.x=-.8;a.elbow.rotation.x=-.45;}}
  if(opt.ride){for(let a of arms){a.shoulder.rotation.x=-1.7;a.shoulder.rotation.z=a.s*.18;}}
  if(act){actTime+=dt;let t=actTime,dur=act==="hug"?2.5:act==="highfive"?1.7:2.1,blend=Math.max(0,Math.min(1,t*5,(dur-t)*5));
   if(act==="hug"){for(let a of arms){a.shoulder.rotation.x=-1.12*blend;a.shoulder.rotation.z=a.s*.48*blend;a.elbow.rotation.x=-.77*blend;}torso.rotation.x=.13*blend;head.rotation.x=.11*blend;}
   else{let a=arms[1];a.shoulder.rotation.x=-1.65*blend;a.shoulder.rotation.z=.53*blend;a.elbow.rotation.x=-.40+Math.sin(t*7)*.38*blend;head.rotation.z=-.035*blend;}
   if(t>=dur)act="";
  }else head.rotation.z=0;
  animateEyes(eyes,time,.7);if(facePatch.visible){let q=(time+.7)%4.9;let blink=q<.13?Math.max(0,1-Math.abs(q-.065)/.065):0;lids.visible=blink>.04;for(let lid of lidParts)lid.scale.y=.014*blink;}
 }
 compact(T,root);return {root,body,torso,head,held,pack,animate,trigger,outfit,facePatch,lids,get action(){return act}};
}
function stuffy(T,id){
 const {group,ell,add,bar,label,faceEyes,mouth,material}=lib(T),root=group(null),body=group(root),head=group(body),legs=[],arms=[];let eyes=[],tail=null,jaw=null,fur="fur",col="#e1d9ca",belly="#ddc2a2"; 
 function limb(s,x,y,z,l,w,c){
  let g=group(body,x,y,z);ell(g,c,0,-l*.34,-.005,w,l*.65,w*.83,fur);ell(g,c,0,-l*.80,-.025,w*1.1,w,w*.98,fur);arms.push({g,s});return g;
 }
 function leg(s,x,y,z,l,w,c,toe="#e4cfac"){let g=group(body,x,y,z);ell(g,c,0,-l*.35,0,w,l*.65,w,fur);ell(g,c,0,-l*.85,-.055,w*1.13,w*.70,w*1.49,fur);for(let i=-1;i<=1;i++)ell(g,toe,i*w*.61,-l*.84,-w*1.23,.026,.026,.021);legs.push({g,s});return g;}
 if(id==="bear"){
  col="#bdb6ac";belly="#e2c8bf";ell(body,col,0,.61,0,.32,.42,.23,fur);ell(body,belly,0,.59,-.18,.225,.277,.086,fur);
  head.position.set(0,1.06,-.014);ell(head,col,0,.06,0,.323,.292,.26,fur);
  for(let s of [-1,1]){ell(head,col,s*.255,.241,.026,.132,.137,.10,fur);ell(head,"#efb9b4",s*.255,.247,-.053,.088,.089,.039,fur);ell(head,"#e4c7b8",s*.087,-.04,-.233,.11,.085,.057,fur);let a=limb(s,s*.30,.83,0,.41,.092,col);ell(a,"#e9aaa6",0,-.345,-.071,.066,.045,.021);}
  ell(head,"#e9d2b9",0,-.09,-.205,.18,.13,.095,fur);ell(head,"#be7779",0,-.045,-.287,.061,.038,.038);mouth(head,-.123,-.279,.13,"#80615b",.035);eyes=faceEyes(head,.114,.102,-.23,.057,"#3c302c",true);
  let scarf=ell(body,"#d9919d",0,.925,0,.27,.052,.225,"fabric");let knot=ell(body,"#e4a5af",-.217,.93,-.05,.078,.062,.055,"fabric");
  for(let j=0;j<2;j++){let bow=ell(body,"#d9919d",-.332-j*.015,.97-j*.084,-.05,.17,.064,.027,"fabric");bow.rotation.z=.4-j*.65;}
  // Heart-shaped chest patch and the original distinctive Mommy Bear message.
  ell(body,"#dd9ea2",-.067,.68,-.248,.106,.098,.026);ell(body,"#dd9ea2",.067,.68,-.248,.106,.098,.026);let p=ell(body,"#dd9ea2",0,.595,-.245,.127,.15,.029);p.rotation.z=.0;label(body,"#1 MOM","#fff1df",0,.625,-.278,.235,.14);
  for(let s of [-1,1]){let g=leg(s,s*.15,.30,0,.29,.105,col,"#e8aaaa");ell(g,"#e4aaa5",0,-.258,-.145,.084,.047,.026);}
 }else if(id==="chomper"){
  col="#f2efe1";belly="#dbc2a1";ell(body,col,0,.58,0,.295,.405,.245,fur);ell(body,belly,0,.58,-.185,.188,.273,.11,fur);
  for(let j=0;j<6;j++){let y=.36+j*.077,ww=.26*Math.sqrt(1-((y-.56)/.28)**2)||.08;bar(body,"#cbb38f",[-ww/2,y,-.267],[ww/2,y,-.267],.008);}
  head.position.set(0,1.02,-.02);ell(head,col,0,.12,0,.33,.286,.278,fur);ell(head,"#faf6e8",0,.008,-.244,.341,.155,.221,fur);ell(head,"#ede6d0",0,-.072,-.22,.30,.102,.194,fur);
  for(let s of [-1,1]){ell(head,"#fffdf7",s*.123,.242,-.105,.113,.142,.115,fur);ell(head,"#362b2a",s*.115,.074,-.416,.027,.036,.025);}
  eyes=faceEyes(head,.124,.227,-.197,.085,"#197aab",true);
  jaw=group(head,0,-.076,-.263);ell(jaw,"#d7bca2",0,-.017,-.012,.299,.037,.119);
  for(let i=-4;i<=4;i++){let tooth=add(jaw,"cone","#fbf7e5",i*.052,-.038,-.095+Math.abs(i)*.009,.022,.060,.022);tooth.rotation.z=Math.PI;}
  for(let s of [-1,1]){limb(s,s*.27,.84,.015,.43,.077,col);leg(s,s*.132,.30,.02,.28,.105,col,"#e2cba9");}
  tail=group(body,0,.33,.18);ell(tail,col,0,.0,.10,.10,.105,.23,fur);
 }else if(id==="elafee"){
  col="#6b747d";belly="#d3c7b7";ell(body,col,0,.60,0,.334,.428,.259,fur);ell(body,belly,0,.56,-.204,.217,.258,.095,fur);
  for(let j=0;j<9;j++){let y=.32+j*.055,ww=.31*Math.sqrt(Math.max(.04,1-((y-.55)/.27)**2));bar(body,"#afa89b",[-ww/2,y,-.287],[ww/2,y,-.287],.009);}
  head.position.set(0,1.03,-.02);ell(head,col,0,.12,0,.33,.305,.274,fur);
  for(let s of [-1,1]){let ear=ell(head,col,s*.287,.105,.015,.175,.217,.069,fur);ear.rotation.z=-s*.26;let pad=ell(head,"#d9c6b9",s*.315,.109,-.047,.12,.166,.023,fur);pad.rotation.z=-s*.27;}
  eyes=faceEyes(head,.119,.187,-.221,.075,"#34302c",true);
  tail=group(head,0,.026,-.225);
  let points=[[0,.02,0],[0,-.10,-.03],[0,-.22,-.095],[.045,-.25,-.17],[.125,-.20,-.20],[.158,-.13,-.20]];
  for(let i=1;i<points.length;i++){bar(tail,col,points[i-1],points[i],.092-i*.008,fur);ell(tail,col,...points[i],.091-i*.008,.085-i*.006,.088-i*.006,fur);}
  ell(tail,"#444c52",.16,-.126,-.20,.031,.025,.043);
  for(let s of [-1,1]){limb(s,s*.30,.78,.005,.41,.083,col);leg(s,s*.145,.295,.02,.28,.109,col,"#ddd0bd");}
 }else{
  col="#608d5a";belly="#c4d0bf";fur="scale";ell(body,col,0,.53,.045,.31,.315,.40,fur);ell(body,belly,0,.58,-.215,.20,.26,.13,fur);
  head.position.set(0,.86,-.20);ell(head,col,0,.10,0,.28,.24,.249,fur);ell(head,col,0,-.015,-.216,.303,.13,.26,fur);ell(head,belly,0,-.085,-.19,.266,.07,.216,fur);
  eyes=faceEyes(head,.106,.16,-.151,.067,"#372e22",true);for(let s of [-1,1])ell(head,"#2e4534",s*.126,.013,-.436,.030,.025,.022);
  jaw=group(head,0,-.071,-.19);ell(jaw,"#844e45",0,-.011,-.045,.235,.043,.124);
  for(let i=-3;i<=3;i++){let a=add(jaw,"cone","#f4eddd",i*.052,-.03,-.127,.022,.05,.022);a.rotation.z=Math.PI;}
  for(let j=0;j<7;j++){let p=ell(body,"#a5b7b7",0,.85+j*.012,.03+j*.092,.070,.235+Math.sin(j*.55)*.11,.08,fur);p.rotation.x=-.12;}
  tail=group(body,0,.42,.35);for(let j=0;j<5;j++){let r=.13-j*.021;ell(tail,col,0,-.018+j*.015,j*.106,r,r*.84,.16,fur);}
  for(let s of [-1,1]){limb(s,s*.245,.68,-.14,.28,.067,col);leg(s,s*.185,.34,.09,.29,.108,col,"#d3d3b8");}
  // Spinee's familiar Santa cap stays with him.
  ell(head,"#f3e9d9",0,.28,.012,.232,.056,.17,fur);let cap=add(head,"cone","#bd3a34",.012,.398,.015,.197,.278,.172,"fabric");cap.rotation.z=-.47;ell(head,"#f5ead9",.119,.515,.008,.068,.062,.063,fur);
 }
 let time=0,action="",actionTime=0;let headBase=head.position.clone();root.scale.setScalar(id==="spiney"?.98:1);
 function trigger(name){action=name;actionTime=0;}
 function animate(dt,opt={}){
  time+=dt;let moving=!!opt.moving,t=time*7,sw=moving?Math.sin(t):0;body.position.y=moving?Math.abs(sw)*.045:Math.sin(time*2.1)*.008;body.rotation.z=moving?sw*.035:0; 
  head.rotation.y=opt.look||Math.sin(time*.9)*.052;head.rotation.x=Math.sin(time*1.2)*.025;head.rotation.z=0;head.position.copy(headBase);
  for(let a of arms){a.g.rotation.x=a.s*sw*.52;a.g.rotation.z=a.s*.12;}
  for(let l of legs){l.g.rotation.x=-l.s*sw*.37;}if(tail){if(id==="elafee")tail.rotation.z=Math.sin(time*2)*.08;else tail.rotation.y=Math.sin(time*(moving?5:2))*.24;}
  if(jaw)jaw.rotation.x=0;
  if(action){actionTime+=dt;let d=action==="hug"?2.5:action==="highfive"?1.7:2.1,blend=Math.max(0,Math.min(1,actionTime*5,(d-actionTime)*5));if(action==="hug"){for(let a of arms){a.g.rotation.x=-1.25*blend;a.g.rotation.z=a.s*.55*blend;}head.rotation.x=.14*blend;body.position.y+=.04*Math.sin(actionTime*5)*blend;}else{let a=arms[1];if(a){a.g.rotation.x=-1.70*blend;a.g.rotation.z=.61*blend+Math.sin(actionTime*8)*.24*blend;}head.rotation.z=-.08*blend;body.position.y+=Math.max(0,Math.sin(actionTime*5))*.055*blend;}if(jaw)jaw.rotation.x=.27*Math.sin(actionTime*4)**2*blend;if(tail&&id==="elafee")tail.rotation.x=-.28*blend;if(actionTime>=d)action="";}
  animateEyes(eyes,time,id==="bear"?.16:id==="chomper"?1.7:id==="elafee"?2.5:3.4);
 }
 function outfit(eq){if(id!=="bear")return;let hp=root.getObjectByName?.("headphones");if(hp)hp.visible=!!eq?.bearphones;else{hp=group(head);hp.name="headphones";for(let s of [-1,1])ell(hp,"#486c82",s*.284,.16,0,.065,.12,.084,"leather");let p=[[-.29,.19,0],[-.25,.305,0],[-.12,.371,0],[.12,.371,0],[.25,.305,0],[.29,.19,0]];for(let j=1;j<p.length;j++)bar(hp,"#344e62",p[j-1],p[j],.028,"leather");hp.visible=!!eq?.bearphones;}}
 compact(T,root);return {root,body,head,arms,legs,animate,trigger,outfit,get action(){return action}};
}
window.EzraRigs={explorer,stuffy,lib};
})();
