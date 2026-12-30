/* Shared catalog, purchases, outfits and 3D meshes. IDs remain stable. */
(()=>{"use strict";
const N="ezraNature.v1",P="ezraDinoEggs.v1",read=(k,f={})=>{try{return JSON.parse(localStorage.getItem(k))||f}catch{return f}},write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const rows=[
["party","Hats","Dino party hat",30,"party","#f2c56c","#237f78"],
["sunhat","Hats","Sun hat",20,"brim","#e1b969","#694c36"],["ranger","Hats","Ranger hat",40,"brim","#597350","#c9a45a"],["baseball","Hats","Baseball cap",25,"cap","#b84c42","#fff1d9"],["beanie","Hats","Cozy beanie",20,"beanie","#6576ac","#f9d7b1"],["crown","Hats","Royal crown",80,"crown","#e7b83e","#b74764"],["santa","Hats","Santa hat",35,"santa","#be433e","#fff7e8"],["pumpkin","Hats","Pumpkin hat",35,"pumpkin","#e88e35","#407456"],["chef","Hats","Chef hat",30,"chef","#fff7e4","#b7c4ce"],["flower","Hats","Flower crown",30,"flower","#ca658c","#f9ce58"],
["round","Glasses","Round glasses",20,"round","#553b36","#a5d2d7"],["aviator","Glasses","Aviator shades",40,"round","#d4ad51","#39586f"],["goggles","Glasses","Explorer goggles",45,"goggle","#a45d35","#63a8bf"],["heart","Glasses","Heart glasses",25,"heart","#d8507e","#efb8cc"],["star","Glasses","Star shades",35,"star","#efbc3c","#7d659b"],["square","Glasses","Square glasses",25,"square","#345e57","#a4d8e2"],
["bandana","Neckwear","Red bandana",15,"scarf","#b84548","#efd9bc"],["bow","Neckwear","Bow tie",20,"bow","#526bad","#e5b955"],["medal","Neckwear","Explorer medal",50,"medal","#326f6a","#edbb46"],["scarf","Neckwear","Winter scarf",30,"scarf","#6a529c","#f6d2c5"],["lei","Neckwear","Flower necklace",25,"lei","#f7b44c","#bc5e88"],["bell","Neckwear","Jingle bell",25,"medal","#a24447","#e6b951"],
["hero","Capes","Hero cape",45,"cape","#ba413c","#e9b44c"],["royal","Capes","Royal cape",75,"cape","#634b9a","#e8bd57"],["rain","Capes","Rain poncho",35,"cape","#f0bd39","#bd812c"],["leaf","Capes","Leaf cape",30,"cape","#4e8a49","#d1bc61"],["snow","Capes","Snow cape",40,"cape","#79b4cf","#f0f7f7"],
["trail","Backpacks","Trail backpack",35,"pack","#8a6b45","#e7c68d"],["berry","Backpacks","Berry backpack",25,"pack","#b95775","#f1c1ca"],["oceanpack","Backpacks","Ocean backpack",40,"pack","#3e8c9d","#a6d4db"],["rocket","Backpacks","Rocket pack",65,"rocket","#bfcbd3","#d45a43"],["picnic","Backpacks","Picnic basket",30,"pack","#bb894f","#e5d3a0"],["space","Backpacks","Space backpack",70,"pack","#535d83","#b1e3ed"]
];
const items=rows.map(([id,category,name,price,shape,color,accent])=>({id:id==="party"?id:"pet-"+id,category,name,price,shape,color,accent})),byId=new Map(items.map(i=>[i.id,i]));
const categories=[...new Set(items.map(i=>i.category))];
function migrate(){const n=read(N),p=read(P,null);if(!p||p.accessoryMigration20)return;p.outfits=p.outfits||{};for(const id of Object.keys(p.have||{})){if(Object.hasOwn(p.outfits,id))continue;const previous=p.wardrobe?.[id];p.outfits[id]=(n.owned?.includes("party")&&(previous===true||(previous===undefined&&n.equipped?.party)))?{Hats:"party"}:{};}p.accessoryMigration20=true;write(P,p);}
try{migrate()}catch(e){console.warn("Accessory migration could not be saved",e)}
function outfit(id,n=read(N),p=read(P)){return {...(p.outfits?.[id]||{})};}
function buy(id){const i=byId.get(id),n=read(N);if(!i)return false;n.owned=Array.isArray(n.owned)?n.owned:[];if(n.owned.includes(id))return true;if((+n.coins||0)<i.price)return false;n.coins-=i.price;n.owned.push(id);write(N,n);return true;}
function change(pet,id,on){const n=read(N),p=read(P),i=byId.get(id);if(!p.have?.[pet]||!window.EzraAnimalRewards?.owned(n,p,pet)||!i||!n.owned?.includes(id))return false;const current=outfit(pet,n,p);if(on)current[i.category]=id;else if(current[i.category]===id)delete current[i.category];p.outfits={...p.outfits,[pet]:current};write(P,p);return true;}
function clear(pet){const p=read(P);if(!p.have?.[pet])return;p.outfits={...p.outfits,[pet]:{}};write(P,p);}
function mesh(i,T){const g=new T.Group(),mat=c=>new T.MeshStandardMaterial({color:c,roughness:.65}),a=mat(i.color),b=mat(i.accent),black=mat("#302f30");
const add=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;g.add(o);return o};
const ball=(m,x,y,z,sx,sy,sz)=>{let o=add(new T.SphereGeometry(1,16,12),m,x,y,z);o.scale.set(sx,sy,sz);return o};
const box=(m,x,y,z,w,h,d,rx=0)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,rx);
const cyl=(m,x,y,z,r1,r2,h,rx=0)=>add(new T.CylinderGeometry(r1,r2,h,24),m,x,y,z,rx);
const ring=(m,x,y,z,r,t,rx=0)=>add(new T.TorusGeometry(r,t,8,24),m,x,y,z,rx);
const shape=i.shape;
if(i.category==="Hats"){
 if(shape==="party"||shape==="santa"){cyl(a,0,.47,0,0,.48,.94);cyl(b,0,.055,0,.49,.49,.11);ball(b,0,.98,0,.11,.11,.11);if(shape==="party")for(let j=0;j<6;j++){let q=j*2.4,y=.2+j%3*.17,r=.48*(1-y/.94);ball(b,Math.cos(q)*r,y,Math.sin(q)*r,.05,.05,.05)}}
 else if(shape==="brim"||shape==="cap"){cyl(a,0,.19,0,.39,.48,.38);cyl(b,0,.06,0,.48,.48,.09);if(shape==="brim")cyl(a,0,.025,0,.76,.76,.055);else ball(a,0,.025,-.45,.47,.045,.43)}
 else if(shape==="crown"){cyl(a,0,.16,0,.48,.49,.32);for(let j=0;j<8;j++){let q=j*Math.PI/4;cyl(a,.41*Math.cos(q),.42,.41*Math.sin(q),0,.15,.4);ball(b,.41*Math.cos(q),.63,.41*Math.sin(q),.07,.07,.07)}}
 else if(shape==="flower"){ring(b,0,.07,0,.45,.055,Math.PI/2);for(let j=0;j<7;j++){let q=j*6.283/7;for(let k=0;k<5;k++){let t=k*6.283/5;ball(a,.44*Math.cos(q)+.09*Math.cos(t),.12,.44*Math.sin(q)+.09*Math.sin(t),.09,.06,.09)}ball(b,.44*Math.cos(q),.17,.44*Math.sin(q),.08,.06,.08)}}
 else if(shape==="pumpkin"){for(let j=0;j<8;j++){let q=j*6.283/8;ball(a,.2*Math.cos(q),.25,.2*Math.sin(q),.28,.28,.28)}cyl(b,0,.58,0,.08,.1,.2)}
 else if(shape==="chef"){cyl(a,0,.18,0,.42,.42,.36);for(let j=0;j<5;j++){let q=j*6.283/5;ball(a,.25*Math.cos(q),.5,.25*Math.sin(q),.29,.27,.29)}cyl(b,0,.045,0,.43,.43,.09)}
 else{ball(a,0,.23,0,.47,.36,.47);cyl(b,0,.07,0,.48,.48,.14);ball(b,0,.62,0,.1,.1,.1)}
}else if(i.category==="Glasses"){
 for(const x of [-.26,.26]){if(shape==="square"){box(a,x,.15,0,.47,.055,.08);box(a,x,-.15,0,.47,.055,.08);for(const k of [-1,1])box(a,x+k*.22,0,0,.055,.32,.08);box(b,x,0,.025,.38,.25,.04)}
 else {let lens=ball(b,x,0,.015,.21,.17,.045);if(shape==="heart"){ball(a,x-.08,.08,-.01,.15,.13,.06);ball(a,x+.08,.08,-.01,.15,.13,.06);let o=box(a,x,-.07,0,.23,.23,.06);o.rotation.z=Math.PI/4;lens.scale.set(.12,.10,.05)}else if(shape==="star"){for(let j=0;j<5;j++){const q=j*6.283/5;let o=add(new T.ConeGeometry(.11,.24,4),a,x+.16*Math.sin(q),.16*Math.cos(q),0,0,0,-q);}}else ring(a,x,0,0,.21,shape==="goggle"?.07:.045);}}
 box(a,0,.04,0,.18,.055,.08);for(const k of [-1,1])box(a,k*.49,0,.25,.055,.055,.5)
}else if(i.category==="Neckwear"){
 ring(a,0,0,0,.48,.07,Math.PI/2);if(shape==="bow"){for(const k of [-1,1]){let o=ball(a,k*.18,-.06,-.46,.22,.14,.08);o.rotation.z=k*.3}ball(b,0,-.06,-.49,.09,.11,.09)}
 else if(shape==="medal"){let o=cyl(b,0,-.27,-.46,.16,.16,.07,Math.PI/2);box(a,0,-.12,-.44,.11,.22,.06)}
 else if(shape==="lei"){for(let j=0;j<10;j++){let q=j*6.283/10;ball(j%2?a:b,.49*Math.cos(q),-.04,.49*Math.sin(q),.12,.12,.12)}}
 else {let o=box(a,.1,-.24,-.43,.33,.42,.07);o.rotation.z=.26;box(b,.1,-.38,-.48,.32,.07,.04)}
}else if(i.category==="Capes"){
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute([-.35,0,0,.35,0,0,-.56,-.65,.4,.56,-.65,.4,0,-.72,.48],3));geo.setIndex([0,2,4,0,4,1,1,4,3]);geo.computeVertexNormals();a.side=T.DoubleSide;add(geo,a,0,0,0);box(b,0,0,0,.76,.08,.1);ball(b,0,-.22,.135,.11,.11,.045)
}else{if(shape==="rocket"){for(const k of [-1,1]){cyl(a,k*.2,0,0,.19,.19,.65);cyl(b,k*.2,.42,0,0,.19,.2);cyl(b,k*.2,-.38,0,.13,.18,.13)}}else{ball(a,0,0,0,.42,.43,.23);ball(b,0,-.13,.2,.30,.18,.1);box(b,0,.35,0,.21,.12,.12);box(black,0,-.06,.30,.22,.025,.025)}}
return g;}
function dispose(group){if(!group)return;group.removeFromParent();group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}})}
/* Model front is -Z, calibrated head region and body width for family-specific fit. */
function attach(root,d,b,head,out,T){const e=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),max=Math.max(e.x,e.y,e.z),bug=d.group==="Bugs",bird=d.group==="Birds"||["duck","chick"].includes(d.id),flat=["manta","dragonfly","butterfly"].includes(d.id),fish=d.habitat==="water",long=["brachio","plesio"].includes(d.id);
const headSize=Math.max(max*.095,Math.min(e.x*(bug?.29:bird?.42:flat?.22:.48),e.y*(flat?.95:long?.22:.48),max*.34));let group=new T.Group();group.name="pet-outfit";root.add(group);
for(const [cat,id] of Object.entries(out)){const item=byId.get(id);if(!item||item.category!==cat)continue;const g=mesh(item,T);g.name="accessory-"+id;g.userData.itemId=id;let scale=headSize,front=head.z-Math.max(headSize*.30,e.z*.07);
if(cat==="Hats")g.position.copy(head);
if(cat==="Glasses"){g.position.set(head.x,head.y-headSize*.37,front);scale*=1.05;}
if(cat==="Neckwear"){g.position.set(head.x,Math.max(b.min.y+headSize*.20,head.y-headSize*.85),head.z+headSize*.3);scale*=1.16;}
if(cat==="Capes"){g.position.set(c.x,b.min.y+e.y*(flat?.84:fish?.72:.73),c.z+e.z*.07);scale=Math.max(headSize,Math.min(e.x*.65,e.z*.48));if(flat||fish)g.rotation.x=-.9;}
if(cat==="Backpacks"){g.position.set(c.x,b.min.y+e.y*(flat?.93:fish?.88:bird?.72:.72),c.z+e.z*.19);scale=Math.max(headSize,Math.min(e.x*.5,e.z*.38));if(flat||fish){g.rotation.x=-Math.PI/2;g.position.y+=scale*.15;}else g.position.y+=scale*.18;}
g.scale.setScalar(scale);group.add(g);}
return group;}
function renderStore(host,{pet=null,onChange=()=>{},onBuy=()=>{},initial="All",onPreview=null}={}){let category=initial;
function paint(){const n=read(N),p=read(P),out=pet?outfit(pet,n,p):{},owned=n.owned||[];host.replaceChildren();const make=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt)el.textContent=txt;if(cls)el.className=cls;return el};const title=make("h3","Pet accessory shop"),balance=make("p",(+n.coins||0)+" coins · Game coins only");host.append(title,balance);const filters=make("div",null,"pa-filters");for(const c of ["All",...categories]){const b=make("button",c);b.type="button";b.setAttribute("aria-pressed",String(c===category));b.onclick=()=>{category=c;paint()};filters.append(b)}host.append(filters);if(pet){const btn=make("button","Take everything off","pa-clear");btn.onclick=()=>{clear(pet);onChange();paint()};host.append(btn);if(onPreview){const cancel=make("button","End try-on");cancel.onclick=()=>onPreview(null);host.append(cancel)}}else{const a=make("a","Try accessories on in the Wildlife Sanctuary");a.href="ezra-pet-dino.html?shop=1";host.append(a)}
const list=make("div",null,"pa-grid");for(const i of items.filter(i=>category==="All"||i.category===category)){const card=make("article",null,"pa-card"),img=make("img");img.src="assets/pet-accessory-"+i.id+".png";img.alt=i.name;img.loading="lazy";card.append(img,make("b",i.name),make("small",owned.includes(i.id)?"Owned":i.price+" coins"));const b=make("button",owned.includes(i.id)?(pet?(out[i.category]===i.id?"Take off":"Put on"):"Owned"):"Buy");b.type="button";b.dataset.accessory=i.id;b.disabled=owned.includes(i.id)?!pet:(+n.coins||0)<i.price;b.onclick=()=>{if(!owned.includes(i.id)){if(buy(i.id)){onBuy();paint()}}else if(pet){change(pet,i.id,out[i.category]!==i.id);onChange();paint()}};card.append(b);if(pet&&onPreview){let tryOn=make("button","Try on");tryOn.type="button";tryOn.onclick=()=>{onPreview(i);};card.append(tryOn);}list.append(card)}host.append(list)}paint();}
window.EzraAccessories={items,categories,byId,outfit,buy,change,clear,mesh,attach,dispose,renderStore};
})();
