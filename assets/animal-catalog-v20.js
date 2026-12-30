(()=>{"use strict";const zones=window.EzraWorldData.zones;
const prehistoric=[
 ["trex","T. rex",0,0,"#839f66","A powerful meat-eating dinosaur.","trex"],
 ["trike","Triceratops",0,1,"#809c88","Three horns on its face.","trike"],
 ["stego","Stegosaurus",0,2,"#ca9a6f","Plates along its back.","stego"],
 ["brachio","Brachiosaurus",0,3,"#a2ac75","A long neck to reach leaves.","brachio"],
 ["para","Parasaurolophus",0,4,"#a4829a","A curved crest on its head.","para"],
 ["ankylo","Ankylosaurus",0,5,"#8a9878","A club at the end of its tail.","ankylo"],
 ["chomper","Chomper",1,0,"#8fbf80","Your friendly little dinosaur pal.","chomper"],
 ["ptera","Pteranodon",1,1,"#ae91ae","A flying prehistoric reptile.","pteranodon"],
 ["spino","Spinosaurus",1,2,"#c49c72","A sail along its back.","spinosaurus"],
 ["raptor","Velociraptor",1,3,"#8aa9b1","A feathered dinosaur.","velociraptor"],
 ["plesio","Plesiosaur",1,4,"#6caca8","A marine reptile with four flippers.","plesiosaur"],
 ["galaxy","Galaxy Dino",1,5,"#8e83ae","A make-believe starry dinosaur.","galaxy"]
].map(([id,name,atlas,i,color,fact,model])=>({id,name,atlas:"dino-atlas-"+(atlas?"b":"a")+".png",index:i,cols:3,rows:2,color,fact,model,group:"Dinosaurs",birth:"egg",habitat:model==="plesiosaur"?"water":"dino"}));
const mammals=new Set(["fawn","rabbit","calf","piglet","lamb","kid","beaver","dolphin","fennec","sloth","jaguar"]);
const birds=new Set(["cardinal","duck","chick","eagle","owl","hummingbird","turkey","roadrunner","macaw"]);
const fish=new Set(["trout","bass","bluegill","clownfish","manta"]);
const aquatic=new Set([...fish,"dolphin","seaturtle","snappingturtle","plesiosaur"]);
const colors={ladybug:"#ba362b",butterfly:"#d78c37",bee:"#d5a94b",grasshopper:"#789e47",dragonfly:"#4eaaa5",ant:"#5d3b2d",fawn:"#b78a60",rabbit:"#c9b9a1",cardinal:"#b54239",trout:"#81a6a7",duck:"#d5bd64",chick:"#e4c56d",calf:"#b79778",piglet:"#d5a4a7",lamb:"#e9e0ca",kid:"#ad9073",bass:"#829b68",bluegill:"#739fa3",snappingturtle:"#85966b",beaver:"#997452",eagle:"#80664d",owl:"#a49a82",hummingbird:"#5b9c79",turkey:"#9b7865",dolphin:"#8cb5bf",seaturtle:"#78a987",clownfish:"#e5833c",manta:"#5e879e",fennec:"#daa974",tortoise:"#b09c70",roadrunner:"#9a9584",lizard:"#7b9f68",macaw:"#c7493e",sloth:"#a7997e",frog:"#73a85e",jaguar:"#d7a35a"};
const all=[...prehistoric];
zones.forEach((z,zi)=>{if(zi===2||zi===9||zi>=10)return;for(const a of z.items){const id=a[0],group=zi===0?"Bugs":zi===3||id==="chick"?"Farm":birds.has(id)?"Birds":aquatic.has(id)?"Water":"Wildlife",habitat=aquatic.has(id)?"water":zi===0?"garden":zi===3||id==="chick"?"farm":zi===7?"desert":zi===8?"jungle":"woodland";all.push({id,name:a[1],atlas:z.atlas,index:a[9],cols:z.cols||3,rows:z.rows||2,color:colors[id]||"#9ba478",fact:a[2],model:id,group,birth:mammals.has(id)||id==="manta"?"adopt":"egg",habitat});}});

window.EzraAnimalCatalog={all,mammals,birds,fish,aquatic};})();
