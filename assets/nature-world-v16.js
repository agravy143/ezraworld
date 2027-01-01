(function(){
"use strict";
const $=id=>document.getElementById(id), T=window.THREE, KEY="ezraNature.v1", EGGKEY="ezraDinoEggs.v1";
const {zones,shop}=window.EzraWorldData;
const tools={lens:["🔎","Magnifying glass","Find bugs"],net:["🦋","Rescue net","Gently help small animals"],rod:["🎣","Fishing rod","Catch and release fish"],binos:["🔭","Binoculars","Zoom in on birds and wildlife"],tweezers:["🧰","Tweezers","Pick up tiny specimens"]};
const island=()=>zones[state.zone], total=z=>zones[z??state.zone].items.length;
function read(k,f){try{const x=JSON.parse(localStorage.getItem(k));return x&&typeof x==="object"?x:f}catch(_){return f}}
let state=read(KEY,{v:1,coins:0,zone:0,unlocked:0,done:{},seen:{},owned:[],equipped:{},coinsFound:{},eggAwards:{},calmDay:""});
state.v=1;state.coins=Math.max(0,Number(state.coins)||0);state.zone=Math.max(0,Math.min(zones.length-1,Math.floor(Number(state.zone)||0)));state.unlocked=Math.max(state.zone,Math.min(zones.length-1,Math.floor(Number(state.unlocked)||0)));for(const k of ["done","seen","equipped","coinsFound","eggAwards","landmarks"])if(!state[k]||typeof state[k]!=="object")state[k]={};if(!Array.isArray(state.owned))state.owned=[];
// Existing players who already finished the third island can immediately sail onward.
for(let z=0;z<zones.length-1;z++){if(z<=state.unlocked&&zones[z].items.every(a=>state.done[a[0]]))state.unlocked=Math.max(state.unlocked,z+1);}
const params=new URLSearchParams(location.search),requested=params.get("zone");
if(requested!==null&&/^\d+$/.test(requested)){const z=+requested;if(z>=0&&z<=state.unlocked&&z<zones.length)state.zone=z;}

function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(_){}}
function award(n){state.coins+=n;save();refresh()}
function wildlifePasses(){let e=read(EGGKEY,{});let earned=Math.floor(((Number(state.archivedAnswers)||0)+Object.values(state.done).filter(Boolean).length+Object.values(state.practice||{}).reduce((n,v)=>n+Math.max(0,Math.floor(Number(v)||0)),0))/3);return Math.max(0,earned+(Number(e.passPurchased)||0)-(Number(e.passSpent)||0));}
function count(z=state.zone){return zones[z].items.filter(a=>state.done[a[0]]).length}
function refresh(){ $("balance").textContent=state.coins;$("islandName").textContent=zones[state.zone].name;$("islandProgress").textContent=count()+" of "+total()+" discoveries";$("islandMeter").style.width=count()/total()*100+"%"; }
let selected="lens",equipped=false,pendingItem=null,optic=null,opticPrevious=false,toolTime=0,toolKind="",toolReady=false,current="";let activeModal=false;
let firstPerson=false;try{firstPerson=localStorage.getItem("ezraNature.view")==="first"}catch(_){}
let finger=null,fpTool=null,modalVoice=null,modalSpeech='',welcomed=false,forceCam=true;
const bonusFacts={"ladybug":["Ladybugs are beetles with hard wing covers.","What kind of insect is a ladybug?","Beetle","Butterfly","Dragonfly"],"butterfly":["A monarch changes from a caterpillar into a butterfly inside a chrysalis.","Where does its big change happen?","Chrysalis","Bird nest","Fish pond"],"bee":["Honeybees make honey from flower nectar.","What do honeybees make?","Honey","Milk","Bread"],"grasshopper":["Grasshoppers have six legs, like other insects.","How many legs?","Six","Four","Eight"],"dragonfly":["Dragonflies often lay their eggs in or near water.","Where do dragonflies lay eggs?","Near water","In a cave","In a cloud"],"ant":["Ants use their antennae to sense smells and communicate.","What helps ants smell?","Antennae","Wings","Tails"],"fawn":["Many fawns have white spots that help them blend into the forest.","What helps a fawn hide?","Spots","Horns","Feathers"],"rabbit":["Rabbits eat grasses and other plants.","What does a rabbit eat?","Grass","Fish","Eggs"],"cardinal":["Northern cardinals sing and make calls to communicate.","How do cardinals communicate?","Songs","Writing","Swimming"],"trout":["Rainbow trout need oxygen dissolved in the water.","What do trout get from water?","Oxygen","Feathers","Sunlight"],"duck":["Ducks have bills to pick up food.","What does a duck use to pick up food?","Bill","Tail","Wing"],"chick":["Newly hatched chicks have soft down feathers.","What covers a baby chick?","Down feathers","Scales","Wool"],"trex":["T. rex had large, sharp teeth that helped it bite food.","What helped T. rex bite?","Sharp teeth","Wings","Horns"],"trike":["Triceratops ate plants and had a bony frill behind its head.","What did Triceratops eat?","Plants","Fish","Meat"],"stego":["Stegosaurus had spikes on the end of its tail.","Where were its spikes?","Tail","Mouth","Feet"],"brachio":["Brachiosaurus walked on four legs. Its front legs were very long.","How many legs did it walk on?","Four","Two","Six"],"para":["Parasaurolophus was a plant eater.","What did it eat?","Plants","Meat","Fish"],"ankylo":["Ankylosaurus had bony armor covering much of its body.","What protected its body?","Armor","Feathers","Wool"],"calf":["A newborn calf drinks milk from its mother.","What does a young calf drink?","Milk","Juice","Tea"],"piglet":["Pigs have split hooves on their feet.","What is on a pig’s feet?","Hooves","Claws","Flippers"],"lamb":["Young lambs drink milk before eating much grass.","What does a young lamb drink?","Milk","Coffee","Soda"],"kid":["Goats are good climbers with strong hooves.","What helps a goat climb?","Hooves","Wings","Flippers"],"bass":["Largemouth bass use a wide mouth to catch prey.","What does a bass use to catch prey?","Mouth","Tail","Scales"],"bluegill":["Bluegill can eat small insects and insect larvae.","What might a bluegill eat?","Insects","Tree bark","Stones"],"snappingturtle":["Snapping turtles are reptiles.","What kind of animal is a snapping turtle?","Reptile","Bird","Insect"],"beaver":["Beavers build dams from sticks and mud.","What do beavers build?","Dams","Nests in trees","Sandcastles"],"eagle":["Eagles have sharp talons to grasp prey.","What helps an eagle grab food?","Talons","Beak feathers","Horns"],"owl":["Owls can turn their heads a long way.","Which body part can an owl turn far?","Head","Tail","Feet"],"hummingbird":["Hummingbirds flap their wings very quickly.","What moves very fast?","Wings","Feet","Beak"],"turkey":["Male wild turkeys can make a gobbling sound.","What sound can a turkey make?","Gobble","Moo","Quack"],"dolphin":["Dolphins use clicks and echoes to locate objects.","What sound helps dolphins find things?","Clicks","Mooing","Hissing"],"seaturtle":["Female sea turtles lay eggs in sand on beaches.","Where do sea turtles lay eggs?","Beach sand","Tree branches","Clouds"],"clownfish":["Clownfish have bright stripes on their bodies.","What pattern do clownfish have?","Stripes","Spots only","No markings"],"manta":["Manta rays filter tiny animals called plankton from water.","What do manta rays eat?","Plankton","Tree leaves","Acorns"],"fennec":["Fennec foxes often rest during the hottest part of the day.","When is a good time for a fennec fox to rest?","During hot daylight","Only in snow","While swimming"],"tortoise":["Desert tortoises have a hard shell.","What protects the tortoise?","Shell","Feathers","Fur"],"roadrunner":["Roadrunners have a crest of feathers on their heads.","Where is the crest?","Head","Tail","Feet"],"lizard":["Collared lizards can run quickly on their hind legs.","What helps a lizard run?","Legs","Wings","Fins"],"macaw":["Macaws use their feet to hold food while eating.","What can a macaw hold food with?","Feet","Tail","Wings"],"sloth":["Sloths have long curved claws that help them hang from branches.","What helps a sloth hang?","Claws","Horns","Fins"],"frog":["Tree frogs are amphibians.","What kind of animal is a tree frog?","Amphibian","Bird","Mammal"],"jaguar":["Jaguars are strong swimmers.","What can a jaguar do well?","Swim","Fly","Spin webs"],"pteranodon":["Pteranodon had a long beak without teeth.","What did its beak lack?","Teeth","A pointed tip","A hard surface"],"spinosaurus":["Spinosaurus had a long, narrow snout.","Which part was long and narrow?","Snout","Foot","Wing"],"velociraptor":["Velociraptor had a curved claw on each second toe.","What did it have on its toe?","Curved claw","Hoof","Flipper"],"plesiosaur":["Plesiosaurs breathed air, so they had to surface.","What did plesiosaurs breathe?","Air","Sand","Seawater"]};
state.practice=state.practice&&typeof state.practice==='object'?state.practice:{};
const choiceColors=['#245aa6','#a14520','#58762c'];
let utterance=null;
function stopSpeech(){if(window.speechSynthesis)window.speechSynthesis.cancel();utterance=null;}
function speakText(text,force=false,fallback=null){
 if(!force&&voice()?.enabled===false)return; silence(); if(!text)return;
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){if(fallback)voice()?.play(fallback,force);return;}
 const u=new SpeechSynthesisUtterance(text);utterance=u;u.lang='en-US';u.rate=.86;u.pitch=1;u.volume=1;
 u.onend=()=>{if(utterance===u)utterance=null;};u.onerror=e=>{if(utterance!==u)return;utterance=null;if(e.error!=='canceled'&&e.error!=='interrupted'&&fallback)voice()?.play(fallback,force);};
 window.speechSynthesis.speak(u);
}
function quizFor(a,learned){const practice=Number(state.practice[a[0]])||0,b=bonusFacts[a[0]],hard=window.EzraLearningV16?.data[a[0]],round=Number(state.adventureRound)||0;
 const useHard=hard&&(!learned||practice%3===1||state.zone>=4);const fresh=learned&&b&&!useHard&&practice%2===0;
 const fact=useHard?hard[0]:fresh?b[0]:a[2],question=useHard?hard[1]:fresh?b[1]:a[3],answers=useHard?hard.slice(2):fresh?b.slice(2):a[4],correct=useHard||fresh?0:a[5];
 const options=answers.map((text,i)=>({text,correct:i===correct}));for(let i=options.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}
 return {fact,question,options};}
function spokenQuiz(name,q){return name+'. '+q.fact+' '+q.question+' '+q.options.map((o,i)=>'Choice '+(i+1)+': '+o.text+'.').join(' ')+' Tap a speaker to hear a choice again. Then choose your answer.';}
const voice=()=>window.EzraVoice;
function speak(id){stopSpeech();if(voice())voice().play(id)}
function silence(){stopSpeech();if(voice())voice().stop()}
function hear(id){modalVoice=id;modalSpeech="";const b=$("hearModal");b.hidden=!id;if(id)speak(id);}
function stopWalking(){finger=null;target=null;arrive=null;if(ring)ring.visible=false;const hint=$("dragHint");if(hint)hint.hidden=true;}
function viewButton(){const b=$("cameraToggle");b.textContent=firstPerson?"👁 First person":"🧭 Third person";b.setAttribute("aria-pressed",String(firstPerson));b.setAttribute("aria-label",firstPerson?"Switch to third-person view":"Switch to first-person view");}
function setView(v){endOptic();firstPerson=!!v;try{localStorage.setItem("ezraNature.view",firstPerson?"first":"third")}catch(_){}stopWalking();forceCam=true;viewButton();note("Tap the ground to walk, or use the arrows.");}
$("cameraToggle").onclick=()=>setView(!firstPerson);
$("hearModal").onclick=()=>{if(modalSpeech)speakText(modalSpeech,true,modalVoice);else if(modalVoice&&voice()){stopSpeech();voice().replay(modalVoice);}};
$("voiceToggle").addEventListener("click",()=>{if(voice()?.enabled===false)stopSpeech();});

function note(s){$("note").textContent=s}
function open(title,html,clip=null){activeModal=true;stopWalking();silence();$("modalTitle").textContent=title;$("modalBody").innerHTML=html;$("overlay").hidden=false;$("hearModal").textContent="🔊 Read";hear(clip);}
function close(){activeModal=false;window.EzraFriends?.stop();silence();modalVoice=null;$("overlay").hidden=true;}
$("closeModal").onclick=close;$("overlay").addEventListener("click",e=>{if(e.target===$("overlay"))close()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
function photo(atlas,i,cls="fact-photo"){let z=island(),cols=z.cols||3,rows=z.rows||2;return '<div class="'+cls+'" style="background-image:url(assets/'+atlas+');background-size:'+(cols*100)+'% '+(rows*100)+'%;background-position:'+((i%cols)*100/(cols-1))+'% '+(Math.floor(i/cols)*100/(rows-1))+'%"></div>';}
function updateEquipment(){ $("held").hidden=!equipped;$("held").textContent=equipped?tools[selected][0]+" Use":"";$("held").setAttribute("aria-label",equipped?"Use "+tools[selected][1]:"");$("actionIcon").textContent=pendingItem!==null&&toolReady?tools[selected][0]:"🔎";$("actionText").textContent=pendingItem!==null&&toolReady?"Use tool":"Find next";updateTool();}
function endOptic(){if(!optic)return;optic=null;$("optics").hidden=true;camera.fov=62;camera.updateProjectionMatrix();firstPerson=opticPrevious;viewButton();forceCam=true;}
function chooseTool(id){if(!tools[id])return;endOptic();selected=id;equipped=true;updateEquipment();close();note(tools[id][1]+" ready. Tap Use.");}
function putAway(){endOptic();equipped=false;pendingItem=null;toolReady=false;updateEquipment();close();note("Tools are back in your backpack.");}
function showTools(){open("Explorer backpack","<div class='grid'>"+Object.entries(tools).map(([id,a])=>'<button class="tile" data-tool="'+id+'"><span class="symbol">'+a[0]+'</span><span><strong>'+a[1]+'</strong><small>'+a[2]+'</small></span></button>').join("")+"</div><button id='stowTool' class='wide secondary'>🎒 Put tools away</button>");document.querySelectorAll("[data-tool]").forEach(b=>b.onclick=()=>chooseTool(b.dataset.tool));$("stowTool").onclick=putAway;}
function aimAt(i){const a=island().items[i];yaw=Math.atan2(player.x-a[7],player.z-a[8]);forceCam=true;}
function finishTool(i){toolTime=0;endOptic();pendingItem=null;toolReady=false;updateEquipment();if(i!==null)encounter(i,true);}
function useTool(){
 if(activeModal||ride||!equipped||toolTime>0)return;
 if(optic){finishTool(pendingItem);return;}
 let i=pendingItem,a=i===null?null:island().items[i];
 if(!a){const range=selected==="binos"?18:3.2;const near=island().items.map((a,i)=>({a,i,d:Math.hypot(player.x-a[7],player.z-a[8])})).filter(v=>(v.a[6]===selected||(selected==="tweezers"&&v.a[6]==="lens"))&&v.d<=range).sort((a,b)=>a.d-b.d)[0];if(near){i=near.i;a=near.a;pendingItem=i;}}
 if(a){const range=selected==="binos"?18:3.5;if(Math.hypot(player.x-a[7],player.z-a[8])>range){goToItem(i);return;}if(a[6]!==selected&&!(selected==="tweezers"&&a[6]==="lens")){note("Choose "+tools[a[6]][1]+" for this discovery.");return;}aimAt(i);}
 if(selected==="binos"||selected==="lens"){opticPrevious=firstPerson;firstPerson=true;optic=selected;camera.fov=selected==="binos"?23:39;camera.updateProjectionMatrix();$("optics").hidden=false;$("optics").className=selected;$("opticAction").textContent=a?"Discover "+a[1]:"Put away";$("opticAction").onclick=()=>finishTool(i);viewButton();forceCam=true;note(selected==="binos"?"Look through the binoculars.":"Look closely through the lens.");return;}
 toolKind=selected;toolTime=.8;note(selected==="net"?"Sweep the rescue net!":selected==="tweezers"?"Gently pick up the specimen.":"Cast and reel in your line.");
 setTimeout(()=>{if(toolKind===selected&&!activeModal)finishTool(i);},820);
}
$("held").onclick=useTool;
function collectEgg(zone){let e=read(EGGKEY,{v:1,eggs:0,found:0,hatched:0,snacks:5,stars:0,bonus:0,active:"chomper",order:["chomper"],have:{chomper:{h:80,p:80,j:80,at:Date.now()}}});e.eggs=(Number(e.eggs)||0)+1;e.found=(Number(e.found)||0)+1;try{localStorage.setItem(EGGKEY,JSON.stringify(e))}catch(_){}if(zone!==null)state.eggAwards[zone]=true;save();}
function encounter(i,inspected=false){const z=zones[state.zone],a=z.items[i];if(!a)return;
 if(!inspected){goToItem(i);return;}
 state.seen[a[0]]=true;save();const learned=!!state.done[a[0]],q=quizFor(a,learned);
 open(a[1],photo(z.atlas,a[9])+'<p>'+q.fact+'</p>'+(learned?'<div class="notice">New challenge · practice and discover more</div>':'')+'<h3 class="fact-title">'+q.question+'</h3><div class="choices ezra-choice-list">'+q.options.map((o,j)=>'<div class="ezra-choice-row"><button class="choice ezra-answer" data-choice="'+j+'"><span class="ezra-choice-number" style="background:'+choiceColors[j]+'">'+(j+1)+'</span><span>'+o.text+'</span></button><button class="ezra-listen" data-listen="'+j+'" aria-label="Hear choice '+(j+1)+'">🔊</button></div>').join('')+'</div><div class="notice" id="feedback" role="status"></div>',null);
 modalVoice='z'+state.zone+'-'+i;modalSpeech=spokenQuiz(a[1],q);$("hearModal").hidden=false;$("hearModal").textContent='🔊 Hear all';speakText(modalSpeech,false,null);
 document.querySelectorAll('[data-listen]').forEach(b=>b.onclick=()=>{let j=+b.dataset.listen;speakText('Choice '+(j+1)+'. '+q.options[j].text,true);});
 document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{let j=+b.dataset.choice;if(!q.options[j].correct){b.classList.add('try');$("feedback").textContent='Try another answer.';speakText('Good try! Listen to the other choices and try again.',false,'g6');return;}
 const wasLearned=!!state.done[a[0]],passesBefore=wildlifePasses();state.practice[a[0]]=wasLearned?(Number(state.practice[a[0]])||0)+1:0;
 if(!wasLearned){state.done[a[0]]=true;let marker=markers[i];if(marker){marker.b.textContent='✓';marker.b.classList.add('done');}award(10);if(count()===total()){if(!state.eggAwards[state.zone]){collectEgg(state.zone);award(25);}state.unlocked=Math.max(state.unlocked,Math.min(zones.length-1,state.zone+1));}}
 if(wasLearned)award(2);
 save();const passEarned=wildlifePasses()>passesBefore;b.classList.add('correct');document.querySelectorAll('[data-choice]').forEach(x=>x.disabled=true);$("feedback").textContent=(wasLearned?'Great work! +2 coins':'You learned it! +10 coins')+(passEarned?' · New wildlife pass!':'');speakText('Great work, Ezra! '+q.options[j].text+' is right.'+(passEarned?' You earned a wildlife pass for a new animal friend!':''),false,'g5');if(passEarned){let claim=document.createElement("a");claim.className="wide secondary";claim.href="ezra-pet-dino.html#eggs";claim.textContent="🎫 Welcome a new animal";$("modalBody").append(claim);}let c=document.createElement('button');c.className='wide';c.textContent=!wasLearned&&count()===total()?'Island complete!':'Keep exploring';$("modalBody").append(c);c.onclick=()=>{close();if(!wasLearned&&count()===total())complete();else note('Ready for another discovery!');};});}
function complete(){const z=state.zone;if(count(z)!==total(z))return;let fresh=!state.eggAwards[z];if(fresh){collectEgg(z);award(25);}if(z<zones.length-1){state.unlocked=Math.max(state.unlocked,z+1);save();}open("Island complete!",'<p>'+total(z)+' discoveries in your journal. '+(fresh?'You earned a dinosaur egg and 25 bonus coins.':'Your dinosaur egg and bonus coins are saved.')+'</p>'+(z<zones.length-1?'<button id="nextIsland" class="wide">Sail to '+zones[z+1].name+'</button>':'<p>You completed all ten islands!</p>')+'<a class="wide secondary" href="ezra-pet-dino.html">Visit the wildlife sanctuary</a><a class="wide secondary" href="index.html">Ezra’s Clubhouse</a><button class="wide secondary" id="stay">Keep exploring</button>','g7');$("stay").onclick=close;if($("nextIsland"))$("nextIsland").onclick=()=>switchZone(z+1);}
function showJournal(){const z=zones[state.zone];open("Field journal",'<p>'+count()+' of '+total()+' learned. Discover them in the island.</p><div class="grid">'+z.items.map((a,i)=>'<button class="journal-item '+(state.seen[a[0]]?'found':'')+'" data-j="'+i+'">'+photo(z.atlas,a[9],"journal-photo")+'<span><b>'+(state.seen[a[0]]?a[1]:"Mystery discovery")+'</b><small>'+(state.done[a[0]]?'✓ Learned':state.seen[a[0]]?'Try again':'Find on island')+'</small></span></button>').join("")+'</div>'+(count()===total()?'<button id="islandComplete" class="wide">Island complete</button>':''));document.querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>{let i=+b.dataset.j;if(state.seen[z.items[i][0]])encounter(i);else{close();goToItem(i);}});if($("islandComplete"))$("islandComplete").onclick=complete;}
function resetAdventure(){open("Start a new adventure?","<p>Return to Discovery Cove and unlock every island again with new challenges. Your coins, eggs, animals, purchases and earned wildlife passes stay safe.</p><button class='wide' id='confirmReset'>Start over</button><button class='wide secondary' id='cancelReset'>Keep my progress</button>");$("cancelReset").onclick=showMap;$("confirmReset").onclick=()=>{const old=JSON.parse(JSON.stringify(state));try{localStorage.setItem("ezraNature.backupBeforeReset",JSON.stringify(old));}catch(e){note("Could not save backup. Reset canceled.");return;}state.archivedAnswers=(Number(state.archivedAnswers)||0)+Object.values(state.done).filter(Boolean).length+Object.values(state.practice||{}).reduce((n,v)=>n+Math.max(0,Math.floor(Number(v)||0)),0);state.adventureRound=(Number(state.adventureRound)||0)+1;state.zone=0;state.unlocked=0;for(const k of ["done","seen","practice","coinsFound","eggAwards","landmarks"])state[k]={};save();try{localStorage.removeItem("ezraNature.positions");}catch(_){}[player.x,player.z,yaw]=zones[0].spawn;location.replace("ezra-dino-island.html?zone=0&new=1");};}
function showMap(){open("Island map",zones.map((z,i)=>'<button class="level-button" data-zone="'+i+'" '+(i>state.unlocked?"disabled":"")+'><span><b>'+z.name+'</b><small>'+z.desc+' · '+count(i)+'/'+total(i)+'</small></span><strong>'+(i>state.unlocked?"🔒 Locked":i===state.zone?"You are here":"Visit")+'</strong></button>').join("")+'<p>Learn all discoveries to open the next island.</p><button class="wide secondary" id="resetAdventure">↻ Start a new adventure</button>');$("resetAdventure").onclick=resetAdventure;document.querySelectorAll("[data-zone]").forEach(b=>b.onclick=()=>switchZone(+b.dataset.zone));}
function showShop(){open("Explorer shop",'<div class="card-wallet"><b>EZRAWORLD · PRETEND DEBIT</b><div class="chip"></div><strong>'+state.coins+' coins</strong><small>Game coins only · no real money</small></div>'+shop.map(([id,em,name,price])=>'<div class="shoprow"><span>'+em+'</span><div><b>'+name+'</b><small style="display:block;color:#527262">'+(state.owned.includes(id)?"Owned":price+" coins")+'</small></div><button data-buy="'+id+'" '+(!state.owned.includes(id)&&state.coins<price?'disabled':'')+'>'+(state.owned.includes(id)?"Equip":"Buy")+'</button></div>').join("")+'<div class="shoprow"><span>🥚</span><div><b>Choose a dinosaur egg</b><small>40 coins</small></div><button id="buyEgg" '+(state.coins<40?'disabled':'')+'>Buy</button></div><p>Earn coins by exploring and answering questions. Every 3 correct answers earns a wildlife pass—even on completed islands.</p><a class="wide secondary" href="ezra-pet-dino.html">🎫 Wildlife Sanctuary · '+wildlifePasses()+' passes</a>');$("buyEgg").onclick=()=>{if(state.coins<40)return;state.coins-=40;collectEgg(null);refresh();showShop();};document.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{let v=shop.find(x=>x[0]===b.dataset.buy);if(!v)return;if(!state.owned.includes(v[0])){if(state.coins<v[3])return;state.coins-=v[3];state.owned.push(v[0]);}if(["sunny","ocean"].includes(v[0]))state.equipped.skin=v[0];else state.equipped[v[0]]=true;save();refresh();applyOutfit();showShop();});}
$("tools").onclick=showTools;$("journal").onclick=showJournal;$("map").onclick=showMap;$("bank").onclick=showShop;$("activities").onclick=showActivities;
let explorerRig=null,companionRig=null,companionAction=0,landmarkInfo=null,sunLight=null,hemiLight=null;
let renderer,scene,camera,ground,world,avatar,bodyGroup,feet=[],heldObject,hat,backpack,skinMats=[],target=null,arrive=null,ride=null,player={x:0,z:19,y:0},yaw=0,distance=7.4,clock=0,last=performance.now(),bugs=[],coinObjs=[],markers=[],terrainGeo,ring,sky,walkPhase=0;
const V=(x,y,z)=>new T.Vector3(x,y,z), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const rad=49;
function shore(x,z){
 const w=island(),a=w.angle,u=x*Math.cos(a)+z*Math.sin(a),v=-x*Math.sin(a)+z*Math.cos(a),r=Math.hypot(u/w.extent[0],v/w.extent[1]),theta=Math.atan2(v/w.extent[1],u/w.extent[0]),c=w.coast;
 let d=(1+c[0]*Math.sin(theta*c[1]+c[2])+.025*Math.sin(theta*7+state.zone)-r)*48;
 // A crescent lagoon cuts into the reef island. All travel points stay on shore.
 if(w.theme==="coral"){const bay=Math.hypot(x-39,z+19);if(bay<17)d=Math.min(d,bay-12.5);}
 return d;
}
function walkable(x,z){return shore(x,z)>3.7}
function h(x,z){
 const w=island(),edge=clamp(shore(x,z)/9,0,1);
 let top=.52+.17*Math.sin(x*.21+state.zone)+.18*Math.cos(z*.25-state.zone);
 for(let [a,b,amp,spread] of w.peaks){let q=((x-a)**2+(z-b)**2)/spread;top+=.68*(w.theme==="desert"?amp/(1+q*q*1.6):amp*Math.exp(-q));}
 if(w.theme==="river"){top-=.45*Math.exp(-((x-(6+4*Math.sin(z*.14)))**2)/8);}
 if(w.theme==="farm")top+=.10*Math.sin(x*.62);
 if(w.theme==="fossil")top+=Math.max(0,Math.sin(x*.30+z*.16))*Math.max(0,Math.cos(z*.28))*1.1;
 if(w.theme==="desert")top+=.24*Math.sin(x*.31+z*.12);
 if(w.theme==="coral")top*=.83;
 let detail=(Math.sin(x*1.18+z*.45)*Math.sin(z*1.12)+.4*Math.sin(x*2.31-z*1.72))*.09;
 return edge*Math.max(.11,top+detail)-(1-edge)*1.9;
}
function distSeg(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)}
function pathDist(x,z){let near=1e6;for(const path of island().paths)for(let j=1;j<path.length;j++)near=Math.min(near,distSeg(x,z,path[j-1],path[j]));return near;}
function coinTrail(){
 let pts=[];const w=island();
 for(const path of w.paths){for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.floor(len/5.1));for(let j=0;j<n;j++){let t=(j+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(walkable(x,z)&&pts.every(p=>Math.hypot(p[0]-x,p[1]-z)>2.3))pts.push([x,z]);}}}
 // Add coins around discovery locations, without repeating the route between islands.
 for(const a of w.items){let p=[a[7]+1.4,a[8]-1.3];if(walkable(...p)&&pts.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>1.8))pts.push(p);}
 return pts.slice(0,34);
}
let tileTextures=[],terrainMaterial=null,textureSlot=0,waterMap=null,waterMaterial=null;
function applyTerrainTexture(){if(!terrainMaterial)return;const theme=island().theme,slot=theme==="coral"?1:theme==="desert"?2:theme==="fossil"?3:0;if(tileTextures[slot]){terrainMaterial.map=tileTextures[slot];terrainMaterial.bumpMap=tileTextures[slot];terrainMaterial.bumpScale=.08;terrainMaterial.needsUpdate=true;}}
function loadTerrainTextures(){
 if(typeof Image==="undefined"||!T.CanvasTexture)return;
 let img=new Image();img.onload=()=>{try{for(let j=0;j<4;j++){let cv=document.createElement("canvas");cv.width=cv.height=512;let c=cv.getContext("2d");if(!c)return;c.filter="grayscale(100%) brightness(185%) contrast(50%)";c.drawImage(img,(j%2)*img.width/2,Math.floor(j/2)*img.height/2,img.width/2,img.height/2,0,0,512,512);let t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=1000;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;tileTextures.push(t);}applyTerrainTexture();}catch(_){}};img.src="assets/terrain-textures.png";
 let ocean=new Image();ocean.onload=()=>{try{let cv=document.createElement("canvas");cv.width=cv.height=512;let c=cv.getContext("2d");if(!c)return;c.filter="grayscale(100%) brightness(188%) contrast(75%)";c.drawImage(ocean,ocean.width/2,ocean.height/2,ocean.width/2,ocean.height/2,0,0,512,512);waterMap=new T.CanvasTexture(cv);waterMap.wrapS=waterMap.wrapT=1000;waterMap.colorSpace=T.SRGBColorSpace;waterMap.anisotropy=4;if(waterMaterial){waterMaterial.map=waterMap;waterMaterial.bumpMap=waterMap;waterMaterial.bumpScale=.045;waterMaterial.needsUpdate=true;}}catch(_){}};ocean.src="assets/clubhouse-materials.png";
}
const F=window.EzraFoundation, materialCache=new Map();function mat(c,em){let k=c+":"+!!em;if(!materialCache.has(k))materialCache.set(k,em?new T.MeshBasicMaterial({color:c}):F.surface({color:c}));return materialCache.get(k)}
let sphereGeo,cylGeo,coneGeo,boxGeo,groundShadows=[];
function mesh(geo,m,g,x=0,y=0,z=0,sx=1,sy=1,sz=1){let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o}
function ell(g,c,x,y,z,sx,sy,sz){return mesh(sphereGeo,mat(c),g,x,y,z,sx,sy,sz)}
function segment(g,a,b,r,c){const p=V(...a),q=V(...b),d=q.clone().sub(p),m=mesh(cylGeo,mat(c),g,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,r,d.length(),r);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}
function circle(g,x,y,z,r,c){return mesh(cylGeo,mat(c),g,x,y,z,r,.06,r)}
function mkTerrain(){const g=new T.BufferGeometry(),ps=[],cols=[],ns=[],ix=[],uv=[],n=118,size=118;let grass=new T.Color(island().grass),sand=new T.Color(island().sand),trail=new T.Color(island().trail),rock=new T.Color(island().rock);for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){let x=(i/n-.5)*size,z=(j/n-.5)*size,y=h(x,z);ps.push(x,y,z);uv.push(x/5.5,z/5.5);let dx=(h(x+.08,z)-h(x-.08,z))/.16,dz=(h(x,z+.08)-h(x,z-.08))/.16,nm=V(-dx,1,-dz).normalize();ns.push(nm.x,nm.y,nm.z);let c=grass.clone();let edge=shore(x,z);if(edge<10)c.lerp(sand,clamp((10-edge)/8,0,1));let p=pathDist(x,z);c.lerp(trail,clamp((1.9-p)/.8,0,1)*.85);if(y>4)c.lerp(rock,clamp((y-4)/9,0,island().theme==="fossil"?.86:.60));if(island().theme==="fossil"&&y>11)c.lerp(new T.Color("#eef3ef"),clamp((y-11)/5,0,.84));if(island().theme==="desert"&&y>3)c.multiplyScalar(.95+.10*Math.sin(y*2.5));c.multiplyScalar(.94+.09*Math.sin(x*.6+z*.2)*Math.sin(z*.45));cols.push(c.r,c.g,c.b);}
for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;ix.push(a,c,b,b,c,d);}g.setAttribute("position",new T.Float32BufferAttribute(ps,3));g.setAttribute("normal",new T.Float32BufferAttribute(ns,3));g.setAttribute("color",new T.Float32BufferAttribute(cols,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(ix);terrainMaterial=F.surface({vertexColors:true});applyTerrainTexture();ground=new T.Mesh(g,terrainMaterial);world.add(ground);terrainGeo=g;
}
function rng(seed){let s=seed;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function tree(x,z,scale,r){let g=new T.Group();g.userData.realTree={kind:2,scale:scale*5.8};g.position.set(x,h(x,z),z);world.add(g);let b=4*scale,l=scale;
 segment(g,[0,0,0],[.15*l,b*.65,0],.24*l,"#795b42");segment(g,[.15*l,b*.6,0],[.48*l,b,0],.15*l,"#795b42");for(let k=0;k<4;k++){let a=k*Math.PI*.5+r()*0.7,xx=Math.cos(a)*.8*l,zz=Math.sin(a)*.8*l;segment(g,[.18*l,b*.6,0],[xx,b*.87,zz],.10*l,"#816146");ell(g,["#4c8952","#5e9b57","#78aa61","#5a995b"][k],xx,b*.91+r()*.4,zz,1.4*l,1.05*l,1.4*l);}ell(g,"#6ba35c",.45*l,b*1.07,0,1.42*l,1.17*l,1.4*l);}
function palm(x,z,s){let g=new T.Group();g.userData.realTree={kind:0,scale:s*5.7};g.position.set(x,h(x,z),z);world.add(g);let a=[0,0,0];for(let i=1;i<=5;i++){let b=[.9*s*(i/5)**2,i*s*.75,.35*s*i/5];segment(g,a,b,(.19-.013*i)*s,"#926e4d");a=b;}for(let i=0;i<7;i++){let q=i*Math.PI*2/7,xx=Math.cos(q),zz=Math.sin(q);let f=ell(g,i%2?"#367b55":"#589b62",a[0]+xx*s*.85,a[1]-.1*s,a[2]+zz*s*.85,1.35*s,.105*s,.31*s);f.rotation.y=-q;f.rotation.z=-.2;}}
function pine(x,z,scale){let g=new T.Group();g.userData.realTree={kind:1,scale:scale*5.6};g.position.set(x,h(x,z),z);world.add(g);segment(g,[0,0,0],[0,4.7*scale,0],.19*scale,"#795e44");for(let i=0;i<4;i++)mesh(coneGeo,mat(["#335f4a","#437a54","#4f8659","#659565"][i]),g,0,(1.5+i*.94)*scale,0,(1.45-i*.25)*scale,2.05*scale,(1.45-i*.25)*scale);}
function cactus(x,z,s){const g=new T.Group();g.position.set(x,h(x,z),z);world.add(g);segment(g,[0,0,0],[0,2.6*s,0],.24*s,"#709c6a");ell(g,"#709c6a",0,2.6*s,0,.24*s,.3*s,.24*s);for(let j of [-1,1]){segment(g,[0,1.1*s,0],[j*.6*s,1.1*s,0],.16*s,"#709c6a");segment(g,[j*.6*s,1.1*s,0],[j*.6*s,1.95*s,0],.16*s,"#709c6a");ell(g,"#709c6a",j*.6*s,1.95*s,0,.16*s,.16*s,.16*s);}}
function fern(x,z,s){let g=new T.Group();g.position.set(x,h(x,z),z);world.add(g);for(let i=0;i<6;i++){let a=i*Math.PI/3,xx=Math.cos(a),zz=Math.sin(a);let o=ell(g,i%2?"#4a9355":"#72b565",xx*.62*s,.35*s,zz*.62*s,.9*s,.09*s,.19*s);o.rotation.y=-a;o.rotation.z=.24;}}
function terrainRibbon(points,width,color){let ps=[],ix=[],norm=[];for(let i=0;i<points.length;i++){let q=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;for(const side of [-1,1]){let xx=q[0]+dz/len*width*.5*side,zz=q[1]-dx/len*width*.5*side;ps.push(xx,h(xx,zz)+.10,zz);norm.push(0,1,0);}if(i>0){let k=i*2;ix.push(k-2,k-1,k,k,k-1,k+1,k,k-1,k-2,k+1,k-1,k);}}let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(ps,3));g.setAttribute("normal",new T.Float32BufferAttribute(norm,3));g.setIndex(ix);world.add(new T.Mesh(g,mat(color)));}
function horizonScenery(){
 for(let [x,z,height] of island().horizon){let g=new T.BufferGeometry(),ps=[],ns=[],cs=[],ix=[],n=24,size=height*2.3,col=new T.Color(island().theme==="desert"?"#b2a499":island().theme==="fossil"?"#a3bac2":"#86a8ad");
  const elev=(xx,zz)=>{let r=Math.hypot(xx/(size*.55),zz/(size*.40)),e=Math.max(0,1-r),ridge=.76+.24*Math.cos(xx*.25+zz*.14)+.17*Math.sin(zz*.55+xx*.31);return -1.3+height*Math.pow(e,.8)*ridge+height*.14*Math.sin(xx*.4)*Math.cos(zz*.37)*e;};
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){let xx=(i/n-.5)*size,zz=(j/n-.5)*size,y=elev(xx,zz);ps.push(x+xx,y,z+zz);let nm=V(-(elev(xx+.1,zz)-elev(xx-.1,zz))/.2,1,-(elev(xx,zz+.1)-elev(xx,zz-.1))/.2).normalize();ns.push(nm.x,nm.y,nm.z);let c=col.clone().lerp(new T.Color("#d5e1e0"),clamp(y/height,0,1)*(island().theme==="fossil"?.83:.22));c.lerp(new T.Color("#526c53"),clamp(1-y/height,0,1)*.66);c.multiplyScalar(.82+.18*Math.sin(xx*.42+zz*.33)*Math.cos(zz*.51));cs.push(c.r,c.g,c.b);}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;ix.push(a,c,b,b,c,d);}g.setAttribute("position",new T.Float32BufferAttribute(ps,3));g.setAttribute("normal",new T.Float32BufferAttribute(ns,3));g.setAttribute("color",new T.Float32BufferAttribute(cs,3));g.setIndex(ix);world.add(new T.Mesh(g,F.surface({vertexColors:true})));
 }
}
function grassDetail(){if(["desert","fossil","coral"].includes(island().theme))return;const r=rng(4567+state.zone),geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute([-.055,0,0,.055,0,0,.016,.28,.035,-.035,0,.025,.045,0,-.025,-.025,.19,-.06],3));geo.computeVertexNormals();let blades=new T.InstancedMesh(geo,F.surface({color:"#ffffff",side:T.DoubleSide,roughness:1}),1800),o=new T.Object3D(),n=0;for(let i=0;i<8500&&n<1800;i++){let x=(r()-.5)*84,z=(r()-.5)*84;if(shore(x,z)<6||pathDist(x,z)<1.45)continue;o.position.set(x,h(x,z)-.015,z);o.rotation.y=r()*6.28;o.scale.setScalar(.7+r()*1.1);o.updateMatrix();blades.setMatrixAt(n,o.matrix);blades.setColorAt(n,new T.Color(["#536e35","#7c9b4d","#94aa63","#435f30"][i%4]));n++;}blades.count=n;world.add(blades);}
function scenery(){const theme=island().theme,r=rng(124+state.zone*89);
 if(theme==="meadow"){for(let row of [[-18,17],[9,19],[-12,-2],[15,-4]])for(let i=0;i<14;i++){let x=row[0]+(r()-.5)*4,z=row[1]+(r()-.5)*4;if(!walkable(x,z))continue;let y=h(x,z);segment(world,[x,y,z],[x,y+.32,z],.018,"#5a8351");ell(world,["#f8d278","#e7a493","#fbf2d6"][i%3],x,y+.32,z,.10,.055,.10);}}else if(theme==="woodland"){let x=-21,z=-6;for(let j=0;j<4;j++){let xx=x+j*1.2,zz=z+Math.sin(j)*1.5,y=h(xx,zz);segment(world,[xx-1.4,y+.3,zz],[xx+1.4,y+.36,zz+.8],.26,"#78604a");}for(let j=0;j<11;j++){let xx=-23+r()*8,zz=-8+r()*7,y=h(xx,zz);segment(world,[xx,y,zz],[xx,y+.27,zz],.04,"#ded1ac");ell(world,"#b97959",xx,y+.28,zz,.15,.09,.15);}}else if(theme==="pine"){let x=12,z=-17,y=h(x,z);for(let j=0;j<4;j++)ell(world,"#9aaba1",x+j*.5,y+.42,z+.20*j,.55,.57,.48);for(let j=0;j<7;j++){let a=j*Math.PI*2/7;segment(world,[x+Math.cos(a)*.62,y+.95,z+Math.sin(a)*.62],[x+Math.cos(a+.5)*.5,y+.95,z+Math.sin(a+.5)*.5],.04,"#91714b");}}else if(theme==="farm"){
  // Working farm theme: a red barn, carved fence posts, hay bales and planted rows.
  let x=-19,z=1,y=h(x,z),g=new T.Group();g.position.set(x,y,z);world.add(g);
  mesh(boxGeo,mat("#aa5445"),g,0,1.9,0,5.6,3.8,4.2);
  for(const j of [-1,1]){let roof=mesh(boxGeo,mat("#625c51"),g,j*1.4,4.1,0,3.45,.22,4.8);roof.rotation.z=-j*.42;}
  mesh(boxGeo,mat("#643c32"),g,0,1.25,-2.13,1.55,2.5,.07);
  for(let j of [-1,1]){mesh(boxGeo,mat("#d8e3ce"),g,j*1.7,2.15,-2.15,.75,.75,.06);}
  for(let i=0;i<10;i++){let xx=-11+i*2.1;segment(world,[xx,h(xx,0),0],[xx,h(xx,0)+1.1,0],.08,"#9e7951");if(i<9)for(let j of [.40,.86])segment(world,[xx,h(xx,0)+j,0],[xx+2.1,h(xx+2.1,0)+j,0],.045,"#bb9360");}
  for(let j=0;j<5;j++){let zz=-5-j*1.45;terrainRibbon([[1,zz],[10,zz],[18,zz]],.7,"#aa8059");for(let k=0;k<8;k++)ell(world,"#648a45",2+k*2.1,h(2+k*2.1,zz)+.23,zz,.22,.27,.22);}
  for(let j=0;j<5;j++){let xx=-23+r()*4,zz=-8+r()*8;let m=mesh(cylGeo,mat("#d7b26d"),world,xx,h(xx,zz)+.72,zz,.74,.9,.74);m.rotation.z=Math.PI/2;}
 }else if(theme==="river"){let pts=[];for(let i=0;i<45;i++){let zz=-34+i*1.5;pts.push([6+4*Math.sin(zz*.14),zz]);}terrainRibbon(pts,4.1,"#6bc2ca");terrainRibbon(pts,2.4,"#3c9eac");for(let i=0;i<16;i++){let z=-28+i*3.5,x=6+4*Math.sin(z*.14)+(i%2?2.6:-2.6);ell(world,"#a2aaa0",x,h(x,z)+.28,z,.62,.34,.48);}
 }else if(theme==="coral"){for(let i=0;i<15;i++){let x=12+r()*22,z=-17+r()*35,y=h(x,z);let a=ell(world,["#dd927c","#e6bd7d","#845b9a"][i%3],x,y+.25,z,.3,.30,.3);if(i%2===0)for(let j of [-1,1])segment(world,[x,y+.15,z],[x+j*.4,y+.9,z+.12],.09,["#dd927c","#e6bd7d","#845b9a"][i%3]);}}
 else if(theme==="desert"){let x=12,z=-4,y=h(x,z);for(let j of [-1,1])for(let k=0;k<5;k++)ell(world,["#b87854","#c68d5f","#d3a36e"][k%3],x+j*(2.1-k*.20),y+.46+k*.87,z,.87-k*.075,.63,.82);ell(world,"#c38e60",x,y+4.2,z,1.7,.66,.87);for(let i=0;i<17;i++){let x=(r()-.5)*74,z=(r()-.5)*74;if(Math.hypot(x,z)<39&&pathDist(x,z)>3)ell(world,i%2?"#b57e56":"#d09968",x,h(x,z)+.55,z,1.0+r(),.6+r(),.7+r());}}
 else if(theme==="dino"||theme==="fossil"){for(let i=0;i<6;i++){let x=-2+i*.57,z=-5,y=h(x,z);segment(world,[x,y+.1,z],[x+.1,y+.7,z-.2],.095,"#e2dcc5");ell(world,"#ede6d1",x+.1,y+.73,z-.2,.13,.15,.12);}for(let i=0;i<11;i++){let x=(r()-.5)*68,z=(r()-.5)*68;if(Math.hypot(x,z)<39&&pathDist(x,z)>2.4)ell(world,theme==="fossil"?"#aeb8b8":"#8b8876",x,h(x,z)+.58,z,1.3,.7,.9);}}
 else if(theme==="jungle"){let x=17,z=-21;let a=V(x,h(x,z)+.4,z),b=V(19,h(19,-13)+.2,-13);for(let j=0;j<7;j++){let q=a.clone().lerp(b,j/6);ell(world,"#748b79",q.x+1.5,q.y-.7,q.z,1.35,1.15,1.25);}for(let j=-2;j<=2;j++)segment(world,[a.x+j*.16,a.y,a.z],[b.x+j*.16,b.y,b.z],.105,j%2?"#b4e8e3":"#76cbd1");for(let i=0;i<15;i++){let x=(r()-.5)*66,z=(r()-.5)*66;if(Math.hypot(x,z)<38&&pathDist(x,z)>2)fern(x,z,1.0+r());}}
}
function foliage(){const r=rng(945+state.zone*25);for(let i=0;i<(island().theme==="farm"?35:island().theme==="desert"?47:72);i++){let x=(r()-.5)*88,z=(r()-.5)*88;if(shore(x,z)<5||Math.hypot(x-island().spawn[0],z-island().spawn[1])<4||pathDist(x,z)<3||zones[state.zone].items.some(a=>Math.hypot(x-a[7],z-a[8])<2.5)||(island().zip&&Math.hypot(x-island().zip[0][0],z-island().zip[0][1])<4)||(island().slide&&Math.hypot(x-island().slide[0][0],z-island().slide[0][1])<4))continue;let theme=island().theme,scale=.65+r()*.65;groundShadows.push([x,z,scale]);
 if(theme==="desert")cactus(x,z,scale);else if(theme==="pine"||theme==="fossil"||theme==="woodland"&&i%2===0)pine(x,z,scale*(theme==="pine"?1.25:1));else if(theme==="coral")palm(x,z,scale*1.2);else if(theme==="jungle")tree(x,z,scale*1.43,r);else if(theme==="dino"&&i%3===0)fern(x,z,scale*1.2);else (shore(x,z)<9?palm:tree)(x,z,scale,r);}
 for(let i=0;i<(island().theme==="desert"?35:100);i++){let x=(r()-.5)*88,z=(r()-.5)*88;if(shore(x,z)<4.4||pathDist(x,z)<1.7||Math.hypot(x-island().spawn[0],z-island().spawn[1])<3)continue;let y=h(x,z),s=.16+r()*.38;if(i%4===0){let rock=mesh(new T.IcosahedronGeometry(1,1),mat(island().rock),world,x,y+s*.18,z,s*1.4,s*.55,s);rock.rotation.set(.2*i,.4*i,.1*i);}if(i%5===0){let c=["#e9c77f","#dca1a1","#e8d9b3"][i%3];for(let k=0;k<3;k++)ell(world,c,x+(k-1)*.15,y+s*.9+.1,z,.13,.09,.13);}}
 for(let i=0;i<20;i++){let a=r()*Math.PI*2,rr=40+r()*6,x=Math.cos(a)*rr,z=Math.sin(a)*rr;ell(world,"#8b9788",x,h(x,z)+.13,z,.5+r(),.32+r()*.5,.6+r());}
}
function decorativePlants(){
 const F=window.EzraFoliage;if(!F)return;let zone=state.zone,group=world,z=island();
 F.load(T,ts=>{if(world!==group||state.zone!==zone)return;
 for(const g of [...group.children]){const tree=g.userData.realTree;if(!tree||!ts[tree.kind])continue;const {x,y,z}=g.position;F.use(T,ts[tree.kind],group,x,y-.02,z,tree.scale*(tree.kind===0?.84:1.08),tree.scale);group.remove(g);}
 const r=rng(8451+zone*389),theme=z.theme,desert=theme==="desert",snow=theme==="fossil";let made=0;
 const plants=({meadow:[4,5,2,4,5],woodland:[2,1,3,4,5],pine:[1,1,3,5],dino:[3,2,3,5],farm:[5,4,2,5],river:[5,5,4,2],coral:[0,3,5,0],desert:[5],jungle:[0,3,2,4,3],fossil:[1,5]})[theme]||[3,4,5];
 for(let i=0;i<260&&made<(desert?13:snow?24:48);i++){
  const x=(r()-.5)*86,zz=(r()-.5)*86,pd=pathDist(x,zz),height=h(x,zz);
  if(!walkable(x,zz)||pd<2.0||pd>10.0||Math.hypot(x-z.spawn[0],zz-z.spawn[1])<3.6||z.items.some(a=>Math.hypot(x-a[7],zz-a[8])<3.3))continue;
  if(snow&&height>9)continue;
  if(z.rides.includes("zip")&&z.zip.some(a=>Math.hypot(x-a[0],zz-a[1])<4))continue;
  if(z.rides.includes("slide")&&z.slide.some(a=>Math.hypot(x-a[0],zz-a[1])<4))continue;
  let k=plants[Math.floor(r()*plants.length)];if(k<3&&pd<4)k=theme==="coral"?3:5;
  let scale=k<3?4.7+r()*2.1:.65+r()*1.05;
  made++;F.use(T,ts[k],group,x,height-.02,zz,scale*(k===0?.85:1.12),scale);
 }
 });
}
function water(){let n=50,ps=[],c=[],ix=[],norm=[],uv=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){let x=(i/n-.5)*235,z=(j/n-.5)*235;ps.push(x,-.34,z);uv.push(x/16,z/16);let rr=shore(x,z);let co=new T.Color(island().sea);co.lerp(new T.Color("#7ddabf"),clamp((rr+12)/12,0,1));co.multiplyScalar(.97+.03*Math.sin(x*.5+z*.3));c.push(co.r,co.g,co.b);norm.push(0,1,0);}for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;ix.push(a,c,b,b,c,d);}let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(ps,3));g.setAttribute("normal",new T.Float32BufferAttribute(norm,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(ix);waterMaterial=F.surface({vertexColors:true,map:waterMap,roughness:.4});world.add(new T.Mesh(g,waterMaterial));for(let i=0;i<52;i++){let a=i*2.39996,rr=52;let x=Math.cos(a)*rr,z=Math.sin(a)*rr;for(let j=0;j<30;j++){let sd=shore(x,z);if(sd<-5&&sd>-9)break;rr+=sd>0?1.4:sd<-12?-1.4:.8;x=Math.cos(a)*rr;z=Math.sin(a)*rr;}if(shore(x,z)<-1){let o=ell(world,"#c2ebdd",x,-.315,z,.65+(i%3)*.32,.012,.035);o.rotation.y=a;}}}
function makePond(){let [x,z]=island().pond||[19,12],y=h(x,z);circle(world,x,y+.06,z,3.3,"#80c6ba");circle(world,x,y+.09,z,2.7,"#4cabae");for(let i=0;i<9;i++){let a=i/9*Math.PI*2;ell(world,"#8d9c80",x+Math.cos(a)*3.1,y+.13,z+Math.sin(a)*3.1,.4,.2,.33);}}
let zipStart=[-20,-21],zipEnd=[15,19];let zipA,zipB;
function zip(){const a=zipStart,b=zipEnd;zipA=V(a[0],h(...a)+3.1,a[1]);zipB=V(b[0],h(...b)+2.8,b[1]);for(const pt of [a,b]){let y=h(...pt);circle(world,pt[0],y+.05,pt[1],2.2,"#d6b781");segment(world,[pt[0],y,pt[1]],[pt[0],y+3.4,pt[1]],.21,"#8a6242");ell(world,"#f3c879",pt[0],y+3.3,pt[1],.35,.35,.35);}segment(world,zipA.toArray(),zipB.toArray(),.045,"#d6e2d4");}
let slideStart=[-13,-18],slideEnd=[3,8],mountStart=[7,14];let slidePath=[],mountObj=null,mountMarker=null,mounted=false;
function makeSlide(){
 slidePath=[];let steps=24,top=h(...slideStart)+1.1,end=h(...slideEnd)+.35;
 for(let i=0;i<=steps;i++){let t=i/steps,x=slideStart[0]+(slideEnd[0]-slideStart[0])*t+2.6*Math.sin(t*Math.PI),z=slideStart[1]+(slideEnd[1]-slideStart[1])*t,y=Math.max(h(x,z)+.35,top+(end-top)*t+.45*Math.sin(t*Math.PI));slidePath.push(V(x,y,z));}
 for(let i=1;i<slidePath.length;i++){let a=slidePath[i-1],b=slidePath[i],d=b.clone().sub(a),mid=a.clone().add(b).multiplyScalar(.5),len=d.length(),side=V(d.z,0,-d.x).normalize();let m=mesh(boxGeo,mat("#e5a258"),world,mid.x,mid.y-.06,mid.z,1.35,.16,len+.06);m.quaternion.setFromUnitVectors(V(0,0,1),d.normalize());for(let j of [-1,1])segment(world,[a.x+side.x*.69*j,a.y+.15,a.z+side.z*.69*j],[b.x+side.x*.69*j,b.y+.15,b.z+side.z*.69*j],.065,"#5eacb5");if(i%4===0)segment(world,[mid.x,h(mid.x,mid.z),mid.z],[mid.x,mid.y-.1,mid.z],.075,"#886c4e");}
 circle(world,slideStart[0],h(...slideStart)+.04,slideStart[1],1.4,"#d7b681");
}
function makeMount(){
 const g=new T.Group();world.add(g);const col=state.zone===9?"#9bb9ac":"#83aa72";
 ell(g,col,0,1.02,0,.62,.59,1.0);ell(g,"#c9d7a3",0,.93,-.2,.42,.4,.66);
 for(let x of [-.43,.43])for(let z of [-.53,.52]){ell(g,col,x,.50,z,.19,.53,.20);ell(g,"#738865",x,.10,z-.11,.22,.12,.29);}
 ell(g,col,0,1.57,-.61,.31,.75,.31);ell(g,col,0,2.13,-.75,.39,.29,.46);ell(g,"#d2dfab",0,2.04,-1.02,.32,.16,.23);for(let x of [-.23,.23]){ell(g,"#fff9dc",x,2.20,-.95,.10,.11,.08);ell(g,"#263f36",x*1.13,2.20,-1.01,.055,.062,.055);}
 for(let i=0;i<7;i++){let t=i/7;ell(g,col,0,1.0-.58*t,.72+i*.22,.22*(1-t)+.04,.23*(1-t)+.05,.26);}
 ell(g,"#805d42",0,1.59,.16,.52,.11,.47);ell(g,"#d9b171",0,1.65,.17,.43,.08,.39);
 g.position.set(mountStart[0],h(...mountStart),mountStart[1]);mountObj=g;
}
function startMount(){if(!mountObj||ride)return;stopWalking();mounted=true;forceCam=true;if(mountMarker)mountMarker.b.hidden=true;$("dismount").hidden=false;note("You’re riding a dinosaur! Slide to steer.");}
function stopMount(){if(!mounted)return;mounted=false;if(mountObj){mountObj.position.set(player.x+.8,player.y,player.z);if(mountMarker){mountMarker.x=mountObj.position.x;mountMarker.z=mountObj.position.z;mountMarker.y=mountObj.position.y+2.6;}}$("dismount").hidden=true;forceCam=true;note("Dinosaur ride finished.");}
function mountHere(){if(mounted){stopMount();return;}if(!mountObj)return;go(mountObj.position.x,mountObj.position.z,startMount);}
function goRide(type){if(ride)return;if(type==="dino"){mountHere();return;}if(mounted)stopMount();if(type==="zip")go(zipStart[0],zipStart[1],()=>startRide("zip"));else if(type==="slide")go(slideStart[0],slideStart[1],()=>startRide("slide"));else if(type==="dino")mountHere();}
// The same original stuffies who live in the clubhouse can accompany Ezra.
let buddy=null,buddyTexture=null,buddyId="";
function refreshBuddy(){
 const F=window.EzraFriends;if(!F)return;let f=F.get(F.selected),button=$("friendBuddy");
 if(button)button.innerHTML='<img src="'+f.image+'" alt="">'+f.name;
 if(!scene||!window.EzraRigs)return;
 if(buddyId===f.id&&buddy){companionRig?.outfit(state.equipped);return;}
 if(buddy)scene.remove(buddy);buddyId=f.id;
 companionRig=window.EzraRigs.stuffy(T,f.id);companionRig.outfit(state.equipped);buddy=companionRig.root;buddy.position.set(player.x,player.y,player.z);scene.add(buddy);
}
function buddyGesture(id,act){
 const F=window.EzraFriends;F.select(id);refreshBuddy();close();stopWalking();companionAction=act==="hug"?2.5:2.1;
 companionRig?.trigger(act);explorerRig?.trigger(act);note(F.hello(id,act==="hug")); 
}
function showFriends(){
 let F=window.EzraFriends;if(!F)return;
 open("My stuffy friends",'<p>Choose a friend to explore with you.</p><div class="grid buddy-grid">'+F.friends.map(f=>'<button class="tile" data-buddy="'+f.id+'"><img src="'+f.image+'" alt=""><strong>'+f.name+'</strong><small>'+(F.selected===f.id?"Adventure buddy":"Take along")+'</small></button>').join("")+'</div><div class="buddy-msg" id="buddyMessage"></div><div class="buddy-actions"><button class="wide secondary" id="hugBuddy">🤗 Hug</button><button class="wide secondary" id="waveBuddy">👋 Wave</button><button class="wide" id="keepBuddy">Explore together</button></div>');
 document.querySelectorAll("[data-buddy]").forEach(b=>b.onclick=()=>{let f=F.get(b.dataset.buddy);F.select(f.id);refreshBuddy();document.querySelectorAll("[data-buddy]").forEach(q=>q.querySelector("small").textContent=q.dataset.buddy===F.selected?"Adventure buddy":"Take along");$("buddyMessage").textContent=F.hello(f.id);});
 $("hugBuddy").onclick=()=>buddyGesture(F.selected,"hug");$("waveBuddy").onclick=()=>buddyGesture(F.selected,"wave");
 $("keepBuddy").onclick=()=>buddyGesture(F.selected,"highfive");
}
if($("friendBuddy"))$("friendBuddy").onclick=showFriends;
function followBuddy(dt){if(!buddy||!companionRig)return;buddy.visible=!ride&&!mounted;
 companionAction=Math.max(0,companionAction-dt);let act=companionAction>0,forward=act?1.03:2.20,side=act?.05:1.28;
 let vx=-Math.sin(yaw)*forward+Math.cos(yaw)*side,vz=-Math.cos(yaw)*forward-Math.sin(yaw)*side,x=player.x+vx,z=player.z+vz;
 if(!walkable(x,z)){x=player.x-Math.sin(yaw)*1.4;z=player.z-Math.cos(yaw)*1.4;}if(!walkable(x,z)){buddy.visible=false;return;}
 let dx=x-buddy.position.x,dz=z-buddy.position.z,dist=Math.hypot(dx,dz),speed=act?5.3:4.8,step=Math.min(1,dt*speed/Math.max(.01,dist));buddy.position.x+=dx*step;buddy.position.z+=dz*step;buddy.position.y=h(buddy.position.x,buddy.position.z);
 let aim=act||dist<.22?Math.atan2(buddy.position.x-player.x,buddy.position.z-player.z):Math.atan2(-dx,-dz),angle=Math.atan2(Math.sin(aim-buddy.rotation.y),Math.cos(aim-buddy.rotation.y));buddy.rotation.y+=angle*(1-Math.exp(-dt*7));companionRig.animate(dt,{moving:dist>.24&&!act,look:0});
}
function showActivities(){
 let z=island(),list=z.rides.map(t=>({zip:["🪢","Zip line","Glide from the hill"],slide:["🛝","Adventure slide","Slide down the hillside"],dino:["🦕",mounted?"Dismount":"Ride a dinosaur","Steer with your finger"]})[t]);
 open("Adventures",list.map((r,i)=>'<button class="level-button" data-ride="'+z.rides[i]+'"><span><b>'+r[0]+' '+r[1]+'</b><small>'+r[2]+'</small></span><strong>Go →</strong></button>').join("")+'<button id="findCoin" class="wide">🪙 Find a coin</button><p>Collect the glowing coins as you explore.</p>');
 document.querySelectorAll("[data-ride]").forEach(b=>b.onclick=()=>{close();goRide(b.dataset.ride);});
 $("findCoin").onclick=()=>{close();let c=coinObjs.filter(c=>c.g.visible).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0];if(c)go(c.x,c.z);else note("You collected all the coins here!");};
}
$("dismount").onclick=stopMount;
function dino(g,color="#8eb66b",s=1){let b=new T.Group();g.add(b);b.scale.setScalar(s);let body=ell(b,color,0,.73,0,.44,.55,.68),belly=ell(b,"#d2d4a0",0,.68,-.3,.31,.38,.39);let neck=ell(b,color,0,1.19,-.31,.26,.52,.3);let head=ell(b,color,0,1.58,-.47,.48,.37,.48);ell(b,"#bdd2a1",0,1.46,-.76,.40,.24,.30);for(let j of [-1,1]){ell(b,"#fff8e9",j*.30,1.66,-.68,.13,.15,.11);ell(b,"#203d36",j*.335,1.65,-.75,.077,.092,.07);ell(b,color,j*.37,.8,-.38,.11,.23,.12);ell(b,color,j*.30,.32,.11,.16,.32,.18);ell(b,"#7da45f",j*.30,.13,-.02,.19,.13,.27);}for(let j=0;j<5;j++){let k=1-j/5;ell(b,color,0,.71-.38*j/5,.45+j*.25,.19*k+.04,.21*k+.03,.28);}return b}
function makeAvatar(){explorerRig=window.EzraRigs.explorer(T);avatar=explorerRig.root;scene.add(avatar);bodyGroup=explorerRig.body;backpack=explorerRig.pack;heldObject=explorerRig.held;applyOutfit();updateTool();}
function applyOutfit(){if(!avatar)return;explorerRig.outfit(state.equipped);companionRig?.outfit(state.equipped);syncFirstTool();}
function syncFirstTool(){
 if(!camera||!heldObject)return;
 if(fpTool)camera.remove(fpTool);
 fpTool=new T.Group();camera.add(fpTool);
 const prop=heldObject.clone(true);prop.position.set(0,0,0);fpTool.add(prop);
 const arm=ell(fpTool,"#efba91",-.02,-.20,.04,.092,.22,.10);arm.rotation.z=-.24;ell(fpTool,"#396e67",-.03,-.36,.045,.13,.11,.12);
 fpTool.position.set(.43,-.42,-.92);fpTool.scale.setScalar(.94);fpTool.rotation.set(-.13,-.15,-.18);fpTool.visible=firstPerson;
}
function updateTool(){if(!heldObject)return;while(heldObject.children.length)heldObject.remove(heldObject.children[0]);const g=heldObject;g.visible=equipped;
 const metal=F.surface({color:"#aebec4",metalness:.72,roughness:.27}),rubber=F.surface({color:"#253b36",roughness:.75}),glass=F.surface({color:"#419cb0",metalness:.45,roughness:.15}),brass=F.surface({color:"#b99c5f",metalness:.5,roughness:.32});
 if(selected==="net"){segment(g,[0,-.17,.09],[.08,.64,-.18],.026,"#a4a9a8");segment(g,[0,-.18,.09],[.025,.13,.02],.047,"#29463a");mesh(new T.TorusGeometry(.28,.018,10,48),brass,g,.08,.86,-.21,1,1.17,1);const ps=[];for(let i=0;i<32;i++){let a=i/32*Math.PI*2;for(let j=0;j<9;j++){let b=j/9,c=(j+1)/9;const v=t=>[.08+Math.cos(a)*.28*Math.cos(t*Math.PI/2),.86+Math.sin(a)*.328*Math.cos(t*Math.PI/2),-.21+.53*Math.sin(t*Math.PI/2)];ps.push(...v(b),...v(c));}for(let j=1;j<=8;j++){let t=j/9,r=.28*Math.cos(t*Math.PI/2),a2=a+Math.PI/16,z=-.21+.53*Math.sin(t*Math.PI/2);ps.push(.08+Math.cos(a)*r,.86+Math.sin(a)*r*1.17,z,.08+Math.cos(a2)*r,.86+Math.sin(a2)*r*1.17,z);}}let geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(ps,3));g.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:"#fff5dc",transparent:true,opacity:.94}))); }
 else if(selected==="binos"){for(const j of [-1,1]){for(const [z,r,len,m] of [[-.14,.11,.30,rubber],[-.29,.125,.08,metal],[-.34,.095,.025,glass],[.03,.078,.07,rubber]]){let o=mesh(new T.CylinderGeometry(r,r,len,24),m,g,j*.13,.1,z);o.rotation.x=Math.PI/2;}}mesh(new T.BoxGeometry(.18,.09,.18),rubber,g,0,.1,-.13);}
 else if(selected==="tweezers"){for(let j of [-1,1]){segment(g,[j*.015,-.05,0],[j*.066,.24,-.14],.016,"#a8b9bd");segment(g,[j*.066,.24,-.14],[j*.009,.44,-.24],.011,"#d6e0e2");}}
 else if(selected==="rod"){segment(g,[0,-.1,0],[.18,.95,-.4],.022,"#5e6547");segment(g,[.18,.95,-.4],[.24,1.2,-.55],.012,"#a6ac88");mesh(new T.CylinderGeometry(.09,.09,.05,20),metal,g,.03,.18,.01).rotation.z=Math.PI/2;segment(g,[.24,1.2,-.55],[.27,.28,-.72],.004,"#f9f1d6");}
 else{segment(g,[0,0,0],[.12,.28,-.23],.035,"#405849");mesh(new T.TorusGeometry(.16,.02,10,32),brass,g,.12,.43,-.24);mesh(new T.CircleGeometry(.145,32),new T.MeshPhysicalMaterial({color:"#bbecf5",transparent:true,opacity:.28,roughness:.15,side:T.DoubleSide}),g,.12,.43,-.24);}
 syncFirstTool();}
function insect(g,id){const dark="#363c36";if(id==="ladybug"){ell(g,"#d4583f",0,.28,0,.32,.23,.4);ell(g,dark,0,.23,-.33,.19,.15,.18);for(let i=0;i<6;i++)ell(g,dark,(i%2?1:-1)*.16,.45-Math.floor(i/2)*.016,-.10+Math.floor(i/2)*.16,.058,.035,.058);}else if(id==="ant"){for(let i=0;i<3;i++)ell(g,"#40352b",0,.25,(i-1)*.26,.15+(i===2?.07:0),.17,.22);}else if(id==="grasshopper"){ell(g,"#87a942",0,.3,0,.18,.20,.56);ell(g,"#9cbd53",0,.38,-.42,.18,.19,.21);for(let i of[-1,1]){segment(g,[i*.1,.35,.2],[i*.36,.54,.33],.055,"#63863f");segment(g,[i*.36,.54,.33],[i*.42,.03,.52],.05,"#63863f");}}else{ell(g,id==="bee"?"#dbab47":id==="dragonfly"?"#4c99ac":"#343e35",0,.3,0,.16,.16,id==="dragonfly"?.57:.36);if(id==="bee")for(let j=0;j<2;j++)ell(g,"#544335",0,.3,.11-j*.2,.165,.16,.07);for(let j of[-1,1])for(let k=0;k<2;k++){let w=ell(g,id==="butterfly"?"#e9a44d":"#c9e7dc",j*(k?.31:.37),.35,(k?.20:-.13),id==="butterfly"?.36:.39,.045,k?.23:.30);w.rotation.z=j*.23;}}
 for(let j of[-1,1])for(let k=0;k<3;k++)segment(g,[j*.10,.25,(k-1)*.2],[j*.29,.06,(k-1)*.26],.017,dark);}
function extendedCreature(g,id){
 const fish=["bass","bluegill","clownfish","dolphin","manta","plesiosaur"],birds=["eagle","owl","hummingbird","turkey","roadrunner","macaw","pteranodon"],reps=["snappingturtle","seaturtle","tortoise","lizard","frog"];
 if(fish.includes(id)){let c=({bass:"#829763",bluegill:"#719eae",clownfish:"#df8d43",dolphin:"#8aaeb8",manta:"#617d90",plesiosaur:"#7ba9a4"})[id],scale=id==="dolphin"||id==="plesiosaur"?1.35:1;g.scale.setScalar(scale);
  ell(g,c,0,.40,0,id==="manta"?.7:.21,.24,.71);ell(g,"#e4ddc5",0,.31,-.10,.17,.10,.42);ell(g,c,0,.39,.68,.29,.23,.075);
  for(let j of [-1,1]){let f=ell(g,c,j*.28,.38,.12,.29,.06,.24);f.rotation.y=j*.35;ell(g,"#263b39",j*.15,.47,-.49,.045,.055,.04);}
  if(id==="clownfish")for(let k=0;k<2;k++)ell(g,"#f6eed6",0,.4,-.21+k*.39,.22,.25,.08);
  if(id==="dolphin")ell(g,c,0,.43,-.75,.12,.10,.25);
  if(id==="plesiosaur"){ell(g,c,0,.73,-.63,.13,.39,.15);ell(g,c,0,.96,-.72,.19,.16,.25);}return;
 }
 if(birds.includes(id)){let c=({eagle:"#80644a",owl:"#a79978",hummingbird:"#438e7d",turkey:"#816c60",roadrunner:"#9a896e",macaw:"#cb5647",pteranodon:"#a9b8c6"})[id],s=id==="hummingbird"?.55:1.05;g.scale.setScalar(s);ell(g,c,0,.64,0,.31,.38,.55);ell(g,id==="eagle"?"#f5ead4":c,0,1.02,-.34,.29,.29,.28);ell(g,"#d1a45e",0,.94,-.63,.13,.09,.22);
  for(let j of [-1,1]){let wing=ell(g,id==="macaw"?"#588fb7":c,j*.36,.65,.12,.31,.12,.43);wing.rotation.y=j*.2;ell(g,"#263a30",j*.19,1.08,-.51,.055,.065,.05);segment(g,[j*.12,.35,.10],[j*.15,.02,.09],.045,"#a68c60");}
  if(id==="turkey")for(let i=0;i<7;i++){let a=-.95+i*.32,w=ell(g,"#ad9176",Math.sin(a)*.58,.65+Math.cos(a)*.49,.48,.11,.47,.08);w.rotation.z=-a;}
  if(id==="owl")for(let j of[-1,1])ell(g,c,j*.17,1.27,-.34,.09,.15,.09);
  if(id==="macaw"||id==="roadrunner")ell(g,id==="macaw"?"#508eb0":c,0,.48,.77,.15,.11,.47);return;
 }
 if(reps.includes(id)){let c=({snappingturtle:"#7f9c6a",seaturtle:"#78a997",tortoise:"#a8966f",lizard:"#84a36a",frog:"#75b97a"})[id];let shell=id.includes("turtle")||id==="tortoise";
  ell(g,c,0,.32,0,.39,shell?.35:.23,.49);if(shell)ell(g,"#8a9062",0,.47,.04,.37,.27,.43);ell(g,c,0,.33,-.47,.22,.20,.27);
  for(let j of [-1,1])for(let k of [-1,1]){let o=ell(g,c,j*.38,.13,k*.27,.22,.09,.19);o.rotation.y=j*k*.5;}
  for(let j of [-1,1])ell(g,"#263e35",j*.15,.41,-.59,.045,.055,.04);if(id==="lizard")ell(g,c,0,.20,.57,.10,.10,.44);if(id==="frog")for(let j of [-1,1])ell(g,c,j*.12,.52,-.43,.11,.13,.12);return;
 }
 if(id==="spinosaurus"||id==="velociraptor"){let b=dino(g,id==="spinosaurus"?"#b2916d":"#82a6a6",.77);if(id==="spinosaurus")for(let i=0;i<6;i++){let m=mesh(coneGeo,mat("#b28f69"),b,0,1.15,.11+i*.13,.16,.45+(3-Math.abs(i-3))*.10,.12);m.rotation.x=-.14;}return;}
 const c=({calf:"#b59579",piglet:"#dea5a0",lamb:"#e7dfcb",kid:"#c5ad86",beaver:"#9a7958",fennec:"#ddad72",sloth:"#a49174",jaguar:"#c99d64"})[id]||"#b2a181";let h1=id==="calf"?.95:id==="lamb"?.67:.65;ell(g,c,0,h1,0,.36,.42,.64);ell(g,c,0,h1+.27,-.52,.32,.29,.30);ell(g,id==="piglet"?"#c78b86":"#c3b094",0,h1+.19,-.79,.23,.14,.18);
 for(let j of [-1,1]){let ear=ell(g,c,j*.26,h1+.43,-.50,.11,id==="fennec"?.27:.17,.10);ear.rotation.z=j*.3;ell(g,"#28382e",j*.2,h1+.33,-.69,.055,.055,.04);for(let zz of [-.37,.40]){ell(g,c,j*.23,h1*.39,zz,.105,h1*.50,.115);ell(g,"#796a59",j*.23,.09,zz-.03,.12,.09,.16);}}
 if(id==="kid")for(let j of [-1,1])segment(g,[j*.13,h1+.45,-.42],[j*.16,h1+.75,-.29],.05,"#9a825f");
 if(id==="calf"||id==="jaguar")for(let i=0;i<7;i++)ell(g,id==="calf"?"#80654f":"#6e4a37",(i%2?1:-1)*.32,h1+Math.sin(i)*.17,-.37+Math.floor(i/2)*.23,id==="calf"?.10:.055,.105,.075);
 if(id==="lamb")for(let i=0;i<8;i++){let a=i*Math.PI*.25;ell(g,"#f0e8d8",Math.cos(a)*.26,h1+.18,Math.sin(a)*.40,.23,.26,.25);}
 if(id==="beaver")ell(g,"#765a42",0,.16,.75,.22,.08,.40);else ell(g,c,0,h1-.04,.72,.10,.11,id==="jaguar"?.42:.21);
}
function creature(g,id){if(state.zone>=3){extendedCreature(g,id);return;}if(state.zone===0)insect(g,id);else if(state.zone===2){dino(g,["#91bc70","#82b7c5","#d8aa72","#bdc782","#bf97b3","#869575"][zones[2].items.findIndex(a=>a[0]===id)],.6);}else if(id==="trout"){ell(g,"#83babe",0,.24,0,.17,.24,.59);ell(g,"#d5aeb0",0,.22,.05,.19,.085,.44);let tail=ell(g,"#709f9f",0,.24,.64,.19,.26,.1);tail.rotation.y=.15;}else{let c=({fawn:"#c49a73",rabbit:"#e4dccc",cardinal:"#c65d4c",duck:"#e7cc78",chick:"#f0d28c"})[id];ell(g,c,0,.46,0,.31,.42,.49);ell(g,c,0,.77,-.28,.27,.28,.27);if(id==="rabbit"){for(let j of[-1,1]){let e=ell(g,c,j*.12,1.02,-.27,.086,.28,.085);e.rotation.z=j*.19;}}else if(id==="fawn"){for(let j of[-1,1]){ell(g,c,j*.21,.91,-.25,.14,.18,.1);segment(g,[j*.2,.4,.24],[j*.2,0,.24],.09,c);segment(g,[j*.2,.4,-.21],[j*.2,0,-.21],.09,c);}for(let i=0;i<4;i++)ell(g,"#fff5e0",.25,.6,-.18+i*.12,.05,.05,.05);}else{ell(g,"#dda569",0,.73,-.55,.13,.10,.18);for(let j of[-1,1])ell(g,c,j*.27,.46,.03,.14,.23,.32);}for(let j of[-1,1])ell(g,"#2a3b33",j*.17,.82,-.43,.06,.07,.05);}}
function marker(label,x,z,y,fn,kind){let b=document.createElement("button");b.className="world-marker "+(kind||"");b.textContent=label;b.onclick=fn;$("markers").append(b);let m={b,x,z,y,kind};markers.push(m);return m}
function go(x,z,fn){if(ride||activeModal)return;if(!walkable(x,z)){let a=player.x,b=player.z;for(let i=0;i<25&&!walkable(x,z);i++){x=x*.88+a*.12;z=z*.88+b*.12;}if(!walkable(x,z))return;}target={x,z};arrive=fn||null;note("Walking…");ring.position.set(x,h(x,z)+.05,z);ring.visible=true;}
function goToItem(i){const a=island().items[i];if(!a)return;endOptic();if(!equipped||selected!==a[6]&&!(selected==="tweezers"&&a[6]==="lens"))chooseTool(a[6]);pendingItem=i;toolReady=false;updateEquipment();let dx=player.x-a[7],dz=player.z-a[8],len=Math.hypot(dx,dz)||1,reach=a[6]==="binos"?5.5:1.55;const ready=()=>{aimAt(i);toolReady=true;updateEquipment();note("Tap Use to explore "+a[1]+".");};if(len<=reach+.4)ready();else go(a[7]+dx/len*reach,a[8]+dz/len*reach,ready);}
function markersAndThings(){bugs=[];coinObjs=[];markers=[];$("markers").replaceChildren();zones[state.zone].items.forEach((a,i)=>{let g=new T.Group();g.position.set(a[7],h(a[7],a[8])+.08,a[8]);world.add(g);creature(g,a[0]);const entry={g,a,i,base:g.position.y};bugs.push(entry);const originWorld=world;if(window.EzraAnimalModels){let size=state.zone===0?1.05:state.zone===2||state.zone===9?2.15:1.55;window.EzraAnimalModels.load(a[0],size).then(real=>{if(world!==originWorld||!g.parent){real.dispose();return;}g.clear();g.add(real.root);entry.real=real;}).catch(()=>{});}marker(state.done[a[0]]?"✓":tools[a[6]][0],a[7],a[8],g.position.y+.95,()=>goToItem(i),"bug" +(state.done[a[0]]?" done":""));});
if(island().rides.includes("zip"))marker("🪢 Zip line",zipStart[0],zipStart[1],h(...zipStart)+3.6,()=>goRide("zip"));
if(island().rides.includes("slide"))marker("🛝 Slide",slideStart[0],slideStart[1],h(...slideStart)+2.0,()=>goRide("slide"));
if(island().rides.includes("dino"))mountMarker=marker("🦕 Ride a dinosaur",mountStart[0],mountStart[1],h(...mountStart)+2.8,mountHere,"mount");
let nest=island().paths[0][2],nx=nest[0]-1.0,nz=nest[1]+1.0;marker("🥚 Egg nest",nx,nz,h(nx,nz)+1.1,()=>go(nx,nz,()=>{open("Egg nest",'<p>Complete all discoveries to earn an egg for your hatchery.</p><button id="eJournal" class="wide">Field journal</button><a class="wide secondary" href="ezra-pet-dino.html">Go to pets</a>');$("eJournal").onclick=showJournal;}));let egg=ell(world,"#e5d4ab",nx,h(nx,nz)+.5,nz,.38,.51,.38);circle(world,nx,h(nx,nz)+.06,nz,1.05,"#ae976a");
const coinPos=coinTrail();coinPos.forEach(([x,z],i)=>{let key=state.zone+":"+i;if(state.coinsFound[key])return;let g=new T.Group();g.position.set(x,h(x,z)+.8,z);let co=mesh(cylGeo,mat("#efbd62"),g,0,0,0,.28,.08,.28);co.rotation.x=Math.PI/2;let inner=mesh(cylGeo,mat("#ffe9a9"),g,0,0,.05,.20,.03,.20);inner.rotation.x=Math.PI/2;world.add(g);coinObjs.push({g,key,x,z,base:g.position.y});});}
function bakeGroundShadows(){
 if(!terrainGeo||!groundShadows.length)return;let p=terrainGeo.attributes.position,c=terrainGeo.attributes.color;
 for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i),dark=0;for(let [tx,tz,sc] of groundShadows){let dx=x-tx-.7*sc,dz=z-tz+.5*sc,dist=(dx*dx+dz*dz)/(3.8*sc*sc);if(dist<6)dark=Math.max(dark,.28*Math.exp(-dist));}if(dark)c.setXYZ(i,c.getX(i)*(1-dark),c.getY(i)*(1-dark),c.getZ(i)*(1-dark));}
 c.needsUpdate=true;
}
function batchScenery(){
 // Combine all static primitive meshes by material to reduce mobile draw calls.
 // Keep the animated wildlife, rider, coins, textured terrain and custom water separate.
 if(!world)return;world.updateMatrixWorld(true);let batches=new Map(),remove=[];
 world.traverse(o=>{
  if(!o.isMesh||!o.geometry||!o.material||Array.isArray(o.material)||o.material.transparent)return;
  if(![sphereGeo,boxGeo,cylGeo,coneGeo].includes(o.geometry))return;
  for(let p=o;p;p=p.parent)if(p===mountObj||p.userData.realTree)return;
  const g=o.geometry,pa=g.attributes.position,no=g.attributes.normal,ix=g.index;if(!pa||!no)return;
  let b=batches.get(o.material);if(!b){b={pos:[],nor:[],idx:[],mat:o.material};batches.set(o.material,b);}let offset=b.pos.length/3,e=o.matrixWorld.elements;
  // Transform vertex normals by the inverse transpose (cofactor matrix); scale is nonuniform.
  let Ax=e[0],Ay=e[1],Az=e[2],Bx=e[4],By=e[5],Bz=e[6],Cx=e[8],Cy=e[9],Cz=e[10];
  let N1=[By*Cz-Bz*Cy,Bz*Cx-Bx*Cz,Bx*Cy-By*Cx],N2=[Cy*Az-Cz*Ay,Cz*Ax-Cx*Az,Cx*Ay-Cy*Ax],N3=[Ay*Bz-Az*By,Az*Bx-Ax*Bz,Ax*By-Ay*Bx];
  for(let i=0;i<pa.count;i++){
   let x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i);b.pos.push(Ax*x+Bx*y+Cx*z+e[12],Ay*x+By*y+Cy*z+e[13],Az*x+Bz*y+Cz*z+e[14]);
   x=no.getX(i);y=no.getY(i);z=no.getZ(i);let nx=N1[0]*x+N2[0]*y+N3[0]*z,ny=N1[1]*x+N2[1]*y+N3[1]*z,nz=N1[2]*x+N2[2]*y+N3[2]*z,L=Math.hypot(nx,ny,nz)||1;b.nor.push(nx/L,ny/L,nz/L);
  }
  if(ix)for(let i=0;i<ix.count;i++)b.idx.push(offset+ix.getX(i));else for(let i=0;i<pa.count;i++)b.idx.push(offset+i);remove.push(o);
 });
 for(const o of remove)if(o.parent)o.parent.remove(o);
 for(const b of batches.values()){let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(b.pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(b.nor,3));g.setIndex(b.idx);g.computeBoundingSphere();world.add(new T.Mesh(g,b.mat));}
}
function showLandmark(){
 let q=island().landmark;if(!q)return;let fresh=!state.landmarks[q.id];if(fresh){state.landmarks[q.id]=true;award(5);}
 open(q.name,'<div class="landmark-art" style="'+window.EzraIslandDesign.atlasStyle(state.zone)+'"></div><p>'+q.fact+'</p><div class="notice">'+(fresh?"✓ Postcard saved · +5 coins":"✓ Postcard in your clubhouse")+'</div><button id="landmarkDone" class="wide">Keep exploring</button>',"landmark"+state.zone);
 $("landmarkDone").onclick=close;
}
function landmarkMarker(){let q=island().landmark;if(!q)return;let x=q.visit[0],z=q.visit[1];if(!walkable(x,z)){x=island().paths[0][1][0];z=island().paths[0][1][1];}
 marker(q.icon+" "+q.name,x,z,h(x,z)+2.2,()=>go(x,z,showLandmark),"landmark-marker");}
function buildWorld(){mounted=false;mountObj=null;mountMarker=null;$("dismount").hidden=true;slidePath=[];groundShadows=[];if(world){scene.remove(world);world.traverse(o=>{if(o.geometry&&![sphereGeo,boxGeo,cylGeo,coneGeo].includes(o.geometry))o.geometry.dispose()});}world=new T.Group();scene.add(world);scene.background=new T.Color(island().sky);if(T.Fog)scene.fog=new T.Fog(island().sky,42,125);let z=island();if(z.zip){[zipStart,zipEnd]=z.zip}if(z.slide){[slideStart,slideEnd]=z.slide}if(z.mount)mountStart=z.mount;water();horizonScenery();if(window.EzraIslandDesign){/* no photographic scenery planes in the playable world */let l=z.landmark.light;if(hemiLight){hemiLight.color.set(l[0]);hemiLight.groundColor.set(l[1]);}if(sunLight)sunLight.color.set(l[0]);}mkTerrain();foliage();if(["woodland","meadow","dino","coral","river","jungle"].includes(island().theme))makePond();scenery();if(island().rides.includes("zip"))zip();if(island().rides.includes("slide"))makeSlide();if(island().rides.includes("dino"))makeMount();bakeGroundShadows();batchScenery();grassDetail();decorativePlants();if(window.EzraIslandDesign)landmarkInfo=window.EzraIslandDesign.build(T,state.zone,world,h,walkable,pathDist);markersAndThings();landmarkMarker();ring=new T.Group();let rr=.55;for(let i=0;i<12;i++){let a=i/12*6.283,b=(i+1)/12*6.283;segment(ring,[rr*Math.cos(a),0,rr*Math.sin(a)],[rr*Math.cos(b),0,rr*Math.sin(b)],.032,"#f8e6b4");}world.add(ring);ring.visible=false;}
function startRide(type="zip"){
 if(ride||!island().rides.includes(type))return;stopWalking();
 let points=type==="zip"?[zipA.clone().add(V(0,-1.6,0)),zipB.clone().add(V(0,-1.6,0))]:slidePath.map(p=>p.clone().add(V(0,.12,0)));
 if(points.length<2)return;ride={type,points,t:0,duration:type==="zip"?5.8:4.7};note(type==="zip"?"Zip line ride!":"Here comes the slide!");
}
function rememberPosition(){if(ride)return;try{let all=read("ezraNature.positions",{});all[state.zone]={x:player.x,z:player.z,yaw};localStorage.setItem("ezraNature.positions",JSON.stringify(all));}catch(_){}}
function restorePosition(){let q=read("ezraNature.positions",{})[state.zone];if(q&&Number.isFinite(q.x)&&Number.isFinite(q.z)&&walkable(q.x,q.z)){player.x=q.x;player.z=q.z;yaw=Number.isFinite(q.yaw)?q.yaw:0;}else{[player.x,player.z,yaw]=island().spawn;}player.y=h(player.x,player.z);}
window.addEventListener("pagehide",rememberPosition);
function switchZone(i){endOptic();pendingItem=null;toolReady=false;updateEquipment();if(i>state.unlocked||i<0||i>=zones.length)return;rememberPosition();state.zone=i;save();close();ride=null;target=null;arrive=null;restorePosition();forceCam=true;buildWorld();if(buddy)buddy.position.set(player.x,player.y+1,player.z);refresh();note("Welcome to "+zones[i].name+"!");}
function action(){if(activeModal||ride)return;if(pendingItem!==null&&toolReady){useTool();return;}let list=zones[state.zone].items.map((a,i)=>({i,d:Math.hypot(player.x-a[7],player.z-a[8]),a})).sort((a,b)=>a.d-b.d);let next=list.find(x=>!state.done[x.a[0]]);if(!next){next=list.sort((a,b)=>(Number(state.practice[a.a[0]])||0)-(Number(state.practice[b.a[0]])||0)||a.d-b.d)[0];if(next){goToItem(next.i);return;}complete();return;}goToItem(next.i);}
$("action").onclick=action;
const keys={};window.addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyA","KeyS","KeyD","ShiftLeft","ShiftRight"].includes(e.code)){e.preventDefault();keys[e.code]=true;}});window.addEventListener("keyup",e=>keys[e.code]=false);window.addEventListener("blur",()=>Object.keys(keys).forEach(k=>keys[k]=false));
function tapGround(px,py){let ndc=V(px/innerWidth*2-1,-py/innerHeight*2+1,.5).unproject(camera),o=camera.position.clone(),d=ndc.sub(o).normalize();let prev=null;for(let t=0;t<120;t+=.35){let q=o.clone().addScaledVector(d,t),hh=h(q.x,q.z);if(q.y<=hh&&prev){if(walkable(q.x,q.z)){let dx=q.x-player.x,dz=q.z-player.z,len=Math.hypot(dx,dz);if(firstPerson&&len>17){dx*=17/len;dz*=17/len;}go(player.x+dx,player.z+dz);}return;}prev=q;}note("Tap the island ground.");}
function addEasyControls(){
 const css=document.createElement('style');css.textContent='.ezra-dpad{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(106px,calc(env(safe-area-inset-bottom) + 98px));z-index:8;display:grid;grid-template-columns:repeat(3,48px);grid-template-rows:repeat(2,48px);gap:5px;pointer-events:auto;touch-action:none}.ezra-dpad button{border:2px solid #e5ead9;background:rgba(17,54,49,.86);color:#fff;border-radius:14px;font-size:26px;box-shadow:0 3px 12px #102e3270;touch-action:none}.ezra-dpad button:active{background:#527c52}.ezra-dpad button:first-child{grid-column:2;grid-row:1}.ezra-dpad button:nth-child(2){grid-column:1;grid-row:2}.ezra-dpad button:nth-child(3){grid-column:2;grid-row:2}.ezra-dpad button:nth-child(4){grid-column:3;grid-row:2}.ezra-choice-row{display:grid;grid-template-columns:minmax(0,1fr) 64px;gap:10px;align-items:stretch;margin:8px 0}.ezra-choice-row .ezra-answer{display:flex;align-items:center;text-align:left;gap:12px;min-height:64px;font-size:1.12rem;width:100%;padding:10px}.ezra-choice-number{flex:none;color:white;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;font-weight:800}.ezra-listen{background:#215b64;color:#fff;border:0;border-radius:14px;min-height:62px;font-size:24px;touch-action:manipulation}.ezra-choice-list{display:block!important}.ezra-choice-row .ezra-answer.correct{outline:3px solid #268648}.ezra-choice-row .ezra-answer.try{outline:2px solid #bb802f}@media(max-width:480px){.ezra-dpad{grid-template-columns:repeat(3,43px);grid-template-rows:repeat(2,43px);bottom:max(115px,calc(env(safe-area-inset-bottom) + 108px));gap:4px}.ezra-dpad button{font-size:24px}.ezra-choice-row{grid-template-columns:minmax(0,1fr) 55px}}';document.head.append(css);
 const pad=document.createElement('div');pad.className='ezra-dpad';pad.setAttribute('aria-label','Hold an arrow to walk');
 for(const [code,label,icon] of [['ArrowUp','Walk forward','↑'],['ArrowLeft','Walk left','←'],['ArrowDown','Walk backward','↓'],['ArrowRight','Walk right','→']]){const b=document.createElement('button');b.type='button';b.textContent=icon;b.setAttribute('aria-label',label);pad.append(b);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(activeModal||ride)return;stopWalking();keys[code]=true;try{b.setPointerCapture(e.pointerId)}catch(_){};});for(const evt of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(evt,()=>keys[code]=false);b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();keys[code]=true;}});b.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();keys[code]=false;}});b.addEventListener('blur',()=>keys[code]=false);}
 document.body.append(pad);const observer=new MutationObserver(()=>{pad.hidden=!$('overlay').hidden;pad.style.display=pad.hidden?'none':'';if(pad.hidden)Object.keys(keys).forEach(k=>keys[k]=false);});observer.observe($('overlay'),{attributes:true,attributeFilter:['hidden']});
}
function input(){
 const el=$("world"),hint=$("dragHint");
 addEasyControls();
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
function frame(now){requestAnimationFrame(frame);F.advance(now,last,step);last=now;renderer.render(scene,camera);}
function step(dt){clock+=dt;let moving=false;if(!activeModal){if(ride){
 ride.t+=dt/ride.duration;let t=Math.min(1,ride.t),ease=t*t*(3-2*t),ps=ride.points,along=ease*(ps.length-1),i=Math.min(ps.length-2,Math.floor(along)),a=ps[i],b=ps[i+1],pos=a.clone().lerp(b,along-i);
 player.x=pos.x;player.z=pos.z;player.y=pos.y;let aim=Math.atan2(a.x-b.x,a.z-b.z),diff=Math.atan2(Math.sin(aim-yaw),Math.cos(aim-yaw));yaw+=diff*(1-Math.exp(-dt*6));avatar.rotation.y=yaw;
 if(t>=1){ride=null;player.y=h(player.x,player.z);award(3);note("Great ride! +3 coins");}
}else{let fx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),fz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);let dx=0,dz=0,pace=1;
if(finger&&finger.drag){
 let horiz=clamp(finger.dx/50,-1,1),vert=clamp(-finger.dy/50,-1,1),mag=Math.hypot(finger.dx,finger.dy);
 if(mag>7){
  if(firstPerson){yaw-=horiz*dt*1.2;dx=-Math.sin(yaw)*vert;dz=-Math.cos(yaw)*vert;}else{dx=Math.cos(yaw)*horiz-Math.sin(yaw)*vert;dz=-Math.sin(yaw)*horiz-Math.cos(yaw)*vert;const l=Math.max(1,Math.hypot(dx,dz));dx/=l;dz/=l;}
  pace=clamp((mag-7)/25,.45,1);note("Lift your finger to stop.");
 }
}else if(fx||fz){target=null;arrive=null;ring.visible=false;if(firstPerson){yaw-=fx*dt*1.2;dx=Math.sin(yaw)*fz;dz=Math.cos(yaw)*fz;}else{dx=Math.cos(yaw)*fx+Math.sin(yaw)*fz;dz=-Math.sin(yaw)*fx+Math.cos(yaw)*fz;let l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;}}else if(target){dx=target.x-player.x;dz=target.z-player.z;let l=Math.hypot(dx,dz);if(l<.24){let callback=arrive;target=null;arrive=null;ring.visible=false;note("Tap a discovery or explore.");if(callback)callback();dx=dz=0;}else{dx/=l;dz/=l;if(firstPerson){let aim=Math.atan2(-dx,-dz),diff=Math.atan2(Math.sin(aim-yaw),Math.cos(aim-yaw));yaw+=diff*(1-Math.exp(-dt*5));}}}
if(dx||dz){let speed=(mounted?6.5:(keys.ShiftLeft||keys.ShiftRight?5.65:3.75))*pace;if(target&&!finger?.drag&&!fx&&!fz)speed=Math.min(speed,Math.hypot(target.x-player.x,target.z-player.z)/dt);const xx=player.x+dx*speed*dt,zz=player.z+dz*speed*dt;const px=player.x,pz=player.z;if(walkable(xx,zz)){player.x=xx;player.z=zz;}else if(walkable(xx,player.z)){player.x=xx;}else if(walkable(player.x,zz)){player.z=zz;}moving=Math.hypot(player.x-px,player.z-pz)>.0001;if(moving)avatar.rotation.y=Math.atan2(-dx,-dz);}player.y=h(player.x,player.z);}}
toolTime=Math.max(0,toolTime-dt);if(heldObject){heldObject.visible=equipped;heldObject.rotation.x=toolTime>0?Math.sin(toolTime/.8*Math.PI)*.9:0;}walkPhase+=dt*(moving?8:2);avatar.position.set(player.x,player.y+(mounted?1.36:0),player.z);if(mounted&&mountObj){mountObj.position.set(player.x,player.y,player.z);mountObj.rotation.y=yaw;avatar.rotation.y=yaw;}explorerRig.animate(dt,{moving,running:moving&&!!(keys.ShiftLeft||keys.ShiftRight),phase:walkPhase,ride:!!ride,mounted});
for(const b of bugs){let flying=["butterfly","bee","dragonfly","cardinal","hummingbird","eagle","macaw","pteranodon"].includes(b.a[0]);b.g.position.y=b.base+(flying?.45+Math.sin(clock*2+b.i)*.15:Math.sin(clock*1.4+b.i)*.02);b.g.rotation.y=Math.sin(clock*.5+b.i)*.25;b.real?.animate(dt,false,"");}
for(const c of coinObjs){if(!c.g.visible)continue;c.g.rotation.y=clock*1.6;c.g.position.y=c.base+Math.sin(clock*2)*.1;if(!activeModal&&!ride&&Math.hypot(player.x-c.x,player.z-c.z)<(mounted?1.35:1.05)){c.g.visible=false;state.coinsFound[c.key]=true;award(1);note("+1 coin");}}
if(companionAction>0)avatar.rotation.y=yaw;avatar.visible=!firstPerson;if(fpTool){fpTool.visible=equipped&&!optic&&firstPerson&&!ride&&!mounted&&companionAction<=0;fpTool.position.x=Math.min(.50,.33*camera.aspect+.04);fpTool.position.y=-.42+(moving?Math.sin(walkPhase)*.014:0);fpTool.rotation.x=-.13+(toolTime>0?Math.sin(toolTime/.8*Math.PI)*.85:0);}
if(firstPerson){
 let want=V(player.x+(mounted?Math.sin(yaw)*.28:0),player.y+(mounted?2.68:2.1),player.z+(mounted?Math.cos(yaw)*.28:0));
 // Keep the camera directly over the player's feet, smooth only terrain height.
 if(forceCam)camera.position.copy(want);else{camera.position.x=want.x;camera.position.z=want.z;camera.position.y+=(want.y-camera.position.y)*(1-Math.exp(-dt*12));}
 if(optic&&pendingItem!==null){let a=island().items[pendingItem];camera.lookAt(a[7],h(a[7],a[8])+.55,a[8]);}else camera.lookAt(camera.position.x-Math.sin(yaw)*10,camera.position.y-(mounted?2.45:1.65),camera.position.z-Math.cos(yaw)*10);
}else{
 let want=V(player.x+Math.sin(yaw)*distance,player.y+distance*.43+1.8,player.z+Math.cos(yaw)*distance);
 if(forceCam)camera.position.copy(want);else camera.position.lerp(want,1-Math.exp(-dt*5));
 camera.lookAt(player.x,player.y+1,player.z-0.7);
}forceCam=false;camera.updateMatrixWorld();
for(const m of markers){let v=V(m.x,m.y,m.z).project(camera),d=Math.hypot(m.x-player.x,m.z-player.z);let visible=!(mounted&&m.kind==="mount")&&v.z>-1&&v.z<1&&Math.abs(v.x)<.96&&Math.abs(v.y)<.83&&d<(m.kind?.startsWith("bug")?40:58);m.b.hidden=!visible||!!optic;if(visible){m.b.style.left=(v.x*.5+.5)*100+"%";m.b.style.top=(-v.y*.5+.5)*100+"%";}}
if(waterMap)waterMap.offset.y=Math.sin(clock*.10)*.025;followBuddy(dt);}
function init(){renderer=F.renderer("island",{canvas:$("world")});scene=new T.Scene();scene.background=new T.Color("#a9d9e6");camera=new T.PerspectiveCamera(62,1,.06,180);scene.add(camera);hemiLight=new T.HemisphereLight("#fff8e7","#8faba6",1.65);scene.add(hemiLight);sunLight=new T.DirectionalLight("#fff1cf",1.8);sunLight.position.set(-20,30,12);scene.add(sunLight);sphereGeo=new T.SphereGeometry(1,12,9);cylGeo=new T.CylinderGeometry(1,1,1,10);coneGeo=new T.CylinderGeometry(0,1,1,16);boxGeo=new T.BoxGeometry(1,1,1);restorePosition();buildWorld();makeAvatar();refreshBuddy();loadTerrainTextures();camera.position.set(player.x,player.y+12,player.z+15);save();input();resize();addEventListener("resize",resize);refresh();updateEquipment();viewButton();note("Tap the ground to walk, or use the arrows.");if(new URLSearchParams(location.search).get("passport"))showJournal();if(new URLSearchParams(location.search).get("shop"))showShop();if(new URLSearchParams(location.search).get("reset"))resetAdventure();last=performance.now();requestAnimationFrame(frame);}
try{init()}catch(e){console.error(e);$("error").hidden=false;}
// Testing/accessibility hooks, no network or account data.
window.EzraNature={useTool,putAway,get equipped(){return equipped?selected:null},get optic(){return optic},get pendingItem(){return pendingItem},get state(){return state},zones,chooseTool,showTools,showShop,showMap,showJournal,goToItem,encounter,switchZone,complete,height:h,setView,get firstPerson(){return firstPerson},get yaw(){return yaw},showActivities,goRide,startRide,startMount,stopMount,get mounted(){return mounted},get riding(){return ride?.type||null},get coinsRemaining(){return coinObjs.filter(c=>c.g.visible).length},shore,coinTrail,zip:()=>({start:zipStart,end:zipEnd}),player,showLandmark,get landmark(){return landmarkInfo}};
})();
