/* Permanent, discovery-earned clubhouse decor. No coins charged. */
(()=>{"use strict";
const K="ezraClubhouse.upgrades.v1",N="ezraNature.v1",D=window.EzraWorldData,R=window.EzraAnimalRewards;
const items=[
["meadow-rug","Meadow woven rug","A new rug in your welcome hall."],
["wildlife-print","Woodland wildlife display","A framed wildlife photograph in the gallery."],
["dino-display","Dinosaur fossil display","A fossil picture and specimen shelf in your gallery."],
["farm-cushions","Farmhouse cushions","New cushions on the stuffy lounge sofa."],
["river-lamps","River stone lanterns","Two warm lanterns by the welcome hall."],
["bird-gallery","Birdwatching display","Bird photographs in the gallery."],
["reef-porthole","Reef viewing window","A reef photograph in the Calm Cove room."],
["canyon-map","Frontier canyon print","A large canyon scene on the outfitter wall."],
["rainforest-botanical","Rainforest botanical wall","A framed rainforest wildlife photograph."],
["fossil-trophy","Fossil expedition plaque","A commemorative fossil display on the gallery wall."],
["city-light","City explorer wall light","A soft, steady illuminated sign in the clubhouse."]
].map(([id,name,description],zone)=>({id,name,description,zone}));
function read(k,f){try{return JSON.parse(localStorage.getItem(k))||f}catch{return f}}
function sync(n=read(N,{})){let s=read(K,{earned:{},placed:{}});s.earned=s.earned||{};s.placed=s.placed||{};let changed=false;for(const i of items){const z=D.zones[i.zone];if(z?.items?.length&&z.items.every(a=>n.done?.[a[0]]||R.earned(n,R.id(a[0])))&&!s.earned[i.id]){s.earned[i.id]=true;changed=true;}}if(changed)try{localStorage.setItem(K,JSON.stringify(s))}catch(_){}return s;}
function set(id,placed){const s=sync();if(!s.earned[id])return false;s.placed[id]=!!placed;try{localStorage.setItem(K,JSON.stringify(s));return true}catch{return false}}
function render(host){if(!host)return;const s=sync();host.replaceChildren();const title=document.createElement("p");title.className="upgrade-count";title.textContent=items.filter(i=>s.earned[i.id]).length+" of "+items.length+" upgrades earned";host.append(title);
const grid=document.createElement("div");grid.className="upgrade-grid";for(const i of items){const z=D.zones[i.zone],card=document.createElement("article"),img=document.createElement("div"),h=document.createElement("h3"),desc=document.createElement("p"),status=document.createElement("small"),b=document.createElement("button");card.className="upgrade-card";img.className="upgrade-preview";img.style.backgroundImage="url(assets/"+(z.preview||z.atlas)+")";if(!z.preview){img.style.backgroundSize=(z.cols||3)*100+"% "+(z.rows||2)*100+"%";img.style.backgroundPosition="0 0";}h.textContent=i.name;desc.textContent=i.description;status.textContent=s.earned[i.id]?"Earned on "+z.name:"🔒 Finish "+z.name;b.textContent=!s.earned[i.id]?"Locked":s.placed[i.id]?"Take down":"Place upgrade";b.disabled=!s.earned[i.id];b.onclick=()=>{if(set(i.id,!s.placed[i.id])){window.EzraHub?.refreshUpgrades();render(host);}};card.append(img,h,desc,status,b);grid.append(card);}host.append(grid);}
window.EzraClubhouseUpgrades={items,sync,set,render};
})();
