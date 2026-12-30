/* Discovery-specific animal rewards. All saved coins, wardrobe and care data are retained. */
(()=>{"use strict";
const D=window.EzraWorldData,alias={pteranodon:"ptera",spinosaurus:"spino",velociraptor:"raptor",plesiosaur:"plesio"};
const id=x=>alias[x]||x;
const z=D.zones[2];
// Fictional dinos also have a real, unique island learning challenge.
for(const item of [
 ["chomper","Chomper","Chomper is Ezra's make-believe dinosaur friend. Real dinosaurs lived long before people.","Did people live at the same time as most dinosaurs?",["No","Yes","Only in winter"],0,"lens",5,14,0],
 ["galaxy","Galaxy Dino","Galaxy Dino is a make-believe dinosaur with stars on its skin. Real stars are hot balls of gas.","Where are real stars found?",["In space","Underwater","Inside a tree"],0,"lens",-8,18,5]
])if(!z.items.some(x=>x[0]===item[0]))z.items.push(item);
const lookup=new Map();D.zones.forEach((zone,zi)=>zone.items.forEach((a,i)=>{if(!a[0].startsWith("city-"))lookup.set(id(a[0]),{id:id(a[0]),raw:a[0],zone:zi,index:i,name:a[1],atlas:["chomper","galaxy"].includes(a[0])?"dino-atlas-b.png":zone.atlas,item:a,zoneName:zone.name});}));
function earned(state,petId){const q=lookup.get(id(petId));return !!q&&(state?.done?.[q.raw]===true||state?.animalDiscoveries?.[id(petId)]===true);}
function remember(state){state.animalDiscoveries=state.animalDiscoveries&&typeof state.animalDiscoveries==="object"?state.animalDiscoveries:{};for(const q of lookup.values())if(state.done?.[q.raw]===true)state.animalDiscoveries[q.id]=true;return state.animalDiscoveries;}
function claims(state,pets){if(!pets.verifiedClaims||typeof pets.verifiedClaims!=="object"){pets.verifiedClaims={};for(const key of Object.keys(pets.have||{}))if(earned(state,key))pets.verifiedClaims[key]=true;}return pets.verifiedClaims;}
function owned(state,pets,petId){return earned(state,petId)&&!!pets?.have?.[petId]&&!!claims(state,pets)[petId];}
// Freeze legacy ownership before a new answer is recorded on any page.
try{const n=JSON.parse(localStorage.getItem("ezraNature.v1")||"{}"),p=JSON.parse(localStorage.getItem("ezraDinoEggs.v1")||"null");if(p){claims(n,p);localStorage.setItem("ezraDinoEggs.v1",JSON.stringify(p));}}catch(_){}
window.EzraAnimalRewards={id,lookup,earned,remember,claims,owned};
})();
