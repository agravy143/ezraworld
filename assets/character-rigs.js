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
 function material(color,kind="",unique=false){let k=color+":"+kind;if(!unique&&mats.has(k))return mats.get(k);let m=new T.MeshLambertMaterial({color,map:kind?grain(kind):null});if(!unique)mats.set(k,m);return m;}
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
 const {group,ell,add,bar,label,faceEyes,mouth,material}=lib(T),root=group(null),body=group(root,0,0,0),torso=group(body,0,1.04,0),head=group(body,0,1.54,-.015);
 let skin="#efba91",skinShadow="#d39173",hair="#d8a74a",hairLight="#f1d28a",hairDark="#b88738",shirt=material("#396e67","fabric",true),pants="#b09a72",boot="#504d42",sole="#3c3f3b";
 // Child-sized rounded torso, undershirt, explorer jacket, stitched vest and pockets.
 ell(torso,shirt,0,.10,0,.235,.34,.158);ell(torso,"#ded3ae",0,.215,-.122,.162,.19,.052,"fabric");
 ell(torso,shirt,-.106,.06,-.12,.118,.245,.055);ell(torso,shirt,.106,.06,-.12,.118,.245,.055);
 bar(torso,"#354c43",[0,-.21,-.163],[0,.297,-.150],.009);for(let y of [-.145,-.03,.08])ell(torso,"#d9bd80",0,y,-.17,.012,.012,.008);
 for(let x of [-.125,.125]){let p=add(torso,"box","#2d5d56",x,-.068,-.155,.115,.112,.038,"fabric");ell(torso,"#748b75",x,-.011,-.18,.066,.025,.011);ell(torso,"#bea878",x,-.023,-.191,.010,.011,.006);}
 ell(torso,"#6c6855",0,-.265,.006,.23,.047,.154,"leather");add(torso,"box","#d3b67d",0,-.264,-.161,.075,.055,.019);
 ell(body,skin,0,1.425,-.008,.095,.147,.085);
 // Face: gently sculpted cheeks, ears and chin; blonde hair modeled in overlapping locks.
 ell(head,skin,0,.16,-.015,.195,.238,.175);ell(head,skin,0,.065,-.059,.167,.122,.148);
 for(let side of [-1,1]){ell(head,skin,side*.193,.115,-.001,.048,.072,.044);ell(head,skinShadow,side*.205,.112,-.028,.020,.044,.019);ell(head,"#e59d86",side*.10,.075,-.157,.035,.026,.018);}
 let eyes=faceEyes(head,.083,.143,-.165,.041,"#382c22");
 for(let s of [-1,1]){let a=ell(head,hairDark,s*.081,.205,-.163,.054,.012,.013);a.rotation.z=-s*.1;}
 ell(head,skinShadow,0,.088,-.185,.034,.038,.041);ell(head,skin,0,.103,-.203,.028,.026,.025);
 mouth(head,.031,-.179,.075,"#965f54",.014);ell(head,"#f4d8bc",0,-.003,-.147,.050,.019,.025);
 ell(head,hair,0,.276,.013,.205,.148,.18);ell(head,hair,0,.19,.112,.18,.134,.100);
 for(let i=0;i<10;i++){let x=-.167+i*.036,y=.266+.045*Math.sin(i*.64),z=-.098-.044*Math.sin(i*.49);let lock=ell(head,i%3===0?hairLight:i%3===1?hair:hairDark,x,y,z,.055,.102,.067);lock.rotation.z=-.38+i*.053;lock.rotation.x=.2;}
 for(let side of [-1,1])for(let i=0;i<3;i++){let a=ell(head,i%2?hairLight:hair,side*.162,.226-i*.036,.025+i*.026,.052,.077,.084);a.rotation.z=side*.35;}
 for(let i=0;i<5;i++){let a=ell(head,i%2?hairLight:hair,-.115+i*.056,.333,.012,.045,.092,.09);a.rotation.x=.61;a.rotation.z=.3;}
 // Backpack is always present; pockets, straps, webbing, bedroll and bottle.
 let pack=group(torso,0,.065,.174),packmat=material("#a95d3b","fabric",true);
 ell(pack,packmat,0,.05,.074,.215,.30,.137);ell(pack,"#543b31",0,-.193,.086,.203,.056,.151,"leather");
 ell(pack,"#c7824c",0,-.065,.185,.165,.135,.047,"fabric");bar(pack,"#e2bc7d",[-.13,.016,.205],[.13,.016,.205],.008);ell(pack,"#d4bf87",.11,.016,.219,.023,.009,.013);
 for(let x of [-.155,.155]){bar(torso,"#573e30",[x,.32,.13],[x*.9,.255,-.123],.026,"fabric");bar(torso,"#573e30",[x*.9,.255,-.123],[x*.88,-.20,-.166],.026,"fabric");add(torso,"box","#c8ad77",x*.87,-.11,-.186,.054,.066,.018);bar(pack,"#604637",[x,.245,.125],[x,-.19,.163],.018,"fabric");}
 let roll=add(pack,"cyl","#70867b",0,.32,.075,.071,.38,.071,"fabric");roll.rotation.z=Math.PI/2;for(let x of [-.12,.12]){let strap=add(pack,"cyl","#654d36",x,.321,.075,.078,.036,.078);strap.rotation.z=Math.PI/2;}
 ell(pack,"#5e9c9a",.225,-.014,.055,.052,.13,.053);add(pack,"cyl","#31565b",.225,.115,.055,.036,.045,.036);label(pack,"E", "#ead7a3",0,-.055,.238,.12,.09);
 // Jointed arms, elbows, wrists, legs, knees and hiking shoes.
 let arms=[],legs=[],hands=[];
 for(let s of [-1,1]){
  let shoulder=group(torso,s*.226,.223,0);ell(shoulder,shirt,s*.02,-.05,0,.090,.134,.094);
  let elbow=group(shoulder,s*.035,-.187,-.003);ell(elbow,skin,0,-.088,0,.055,.115,.057);ell(elbow,"#497e70",0,-.006,0,.068,.039,.071,"fabric");let hand=group(elbow,0,-.18,-.009);ell(hand,skin,0,-.04,0,.062,.081,.047);ell(hand,skin, s*-.04,-.025,-.025,.027,.047,.028);
  arms.push({s,shoulder,elbow});hands.push(hand);
  let hip=group(body,s*.118,.777,0);ell(hip,pants,0,-.127,0,.106,.195,.11,"fabric");add(hip,"box","#968566",s*.06,-.10,.025,.08,.112,.113,"fabric");
  let knee=group(hip,0,-.31,.005);ell(knee,pants,0,-.112,0,.087,.163,.09,"fabric");ell(knee,"#736c55",0,-.236,0,.092,.05,.093,"fabric");let shoe=group(knee,0,-.264,-.016);
  ell(shoe,boot,0,-.05,-.066,.105,.079,.171,"leather");ell(shoe,sole,0,-.105,-.072,.111,.028,.177);
  for(let j=0;j<3;j++)bar(shoe,"#b0a58a",[-.038,-.006,-.039-j*.024],[.038,-.006,-.039-j*.024],.006);
  legs.push({s,hip,knee,shoe});
 }
 // Optional hat belongs to pets, not the explorer. His backpack stays equipped.
 const held=group(hands[1],0,-.015,-.047);let time=0,act="",actTime=0;
 function trigger(name){act=name;actTime=0;}
 function outfit(eq){shirt.color.set(eq?.skin==="sunny"?"#b69245":eq?.skin==="ocean"?"#347e94":"#396e67");packmat.color.set(eq?.backpack?"#b35e75":"#a95d3b");}
 function animate(dt,opt={}){
  time+=dt;let walk=opt.moving&&!opt.ride&&!opt.mounted,phase=(opt.phase??time*8),swing=walk?Math.sin(phase):0;
  body.position.y=walk?Math.abs(swing)*.035:Math.sin(time*2)*.004;body.rotation.z=walk?Math.sin(phase)*.022:0;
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
  animateEyes(eyes,time,.7);
 }
 compact(T,root);return {root,body,torso,head,held,pack,animate,trigger,outfit,get action(){return act}};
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
  // Spiney's familiar Santa cap stays with him.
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
