/* Ezra's original, Amanda-approved stuffy artwork; friends never cost coins. */
(()=>{"use strict";
const FRIENDS=[
 {id:"bear",name:"Mommy Bear",image:"assets/stuffy-bear-v15.webp",hello:"Mommy Bear is right here. You are safe.",voice:"s/391d700643c.mp3",hug:"Big squishy hug! Mommy Bear loves you, Ezra!",hugVoice:"s/aefd2351baa.mp3"},
 {id:"chomper",name:"Chomper",image:"assets/stuffy-chomper-v15.webp",hello:"Chomper is right here with you.",voice:"s/20da43bb0c6.mp3",hug:"Big squishy hug for Chomper!",hugVoice:"s/0037ae2b335.mp3"},
 {id:"elafee",name:"Elephee",image:"assets/stuffy-elafee-v15.webp",hello:"Let's give Elephee a hug!",voice:"s/5543c442bf9.mp3",hug:"Big squishy hug for Elephee!",hugVoice:"s/ea2b4070c15.mp3"},
 {id:"spiney",name:"Spinee",image:"assets/stuffy-spiney-v16.webp",hello:"Hi Ezra! I'm Spinee. Let's play!",voice:"s/a56be084255.mp3",hug:"Big squishy hug for Spinee!",hugVoice:"s/a3dddc04e27.mp3"},
 {id:"toot",name:"Toot",image:"assets/stuffy-toot-v15.webp",hello:"Toot is ready to explore with you!",hug:"A big warm hug from Toot!"},
 {id:"toottoot",name:"Toot Toot",image:"assets/stuffy-toottoot-v15.webp",hello:"Baby Toot Toot is so happy to see you!",hug:"A little cuddle from Toot Toot!"}
],KEY="ezraWorld.travelFriend";
const get=id=>FRIENDS.find(f=>f.id===id)||FRIENDS[0];
let player=null,selected="bear";try{selected=localStorage.getItem(KEY)||"bear"}catch(_){}
function stop(){if(player){player.pause();player=null}}
function speak(file,text){stop();if(!window.EzraVoice?.enabled)return;window.EzraVoice?.stop();if(!file){window.EzraRecorded?.say(text);return;}try{const a=new Audio("audio/voice/"+file);a.volume=.8;player=a;a.play().catch(()=>{});}catch(_){}}
function select(id){selected=get(id).id;try{localStorage.setItem(KEY,selected)}catch(_){}window.dispatchEvent(new Event("ezraFriendChanged"));renderCards();}
function renderCards(){const box=document.getElementById("friendCards");if(!box)return;box.querySelectorAll("[data-friend]").forEach(b=>{b.classList.toggle("selected",b.dataset.friend===selected);b.querySelector("small").textContent=b.dataset.friend===selected?"Adventure buddy":"Say hello";});}
function hello(id, hug=false){const f=get(id);speak(hug?f.hugVoice:f.voice,hug?f.hug:f.hello);let talk=document.getElementById("friendTalk");if(talk){talk.replaceChildren();let p=document.createElement("p");p.textContent=hug?f.hug:f.hello;let h=document.createElement("button");h.textContent="🤗 Hug";h.onclick=()=>window.EzraInteractStuffy?window.EzraInteractStuffy(f.id,"hug"):hello(f.id,true);let w=document.createElement("button");w.textContent="👋 Wave";w.onclick=()=>window.EzraInteractStuffy?window.EzraInteractStuffy(f.id,"wave"):hello(f.id);let hi=document.createElement("button");hi.textContent="✋ High five";hi.onclick=()=>window.EzraInteractStuffy?window.EzraInteractStuffy(f.id,"highfive"):hello(f.id);let t=document.createElement("button");t.textContent=selected===f.id?"✓ Adventure buddy":"Take along";t.onclick=()=>{select(f.id);hello(f.id)};let come=document.createElement("button");come.textContent="Come here";come.onclick=()=>window.EzraInteractStuffy?.(f.id,"come");talk.append(p,come,h,w,hi,t);}return hug?f.hug:f.hello;}
const box=document.getElementById("friendCards");
if(box){for(const f of FRIENDS){const b=document.createElement("button");b.className="friend-card";b.dataset.friend=f.id;const pic=document.createElement("img");pic.src=f.image;pic.alt=f.name;let n=document.createElement("b");n.textContent=f.name;let sub=document.createElement("small");b.append(pic,n,sub);b.onclick=()=>hello(f.id);box.append(b);}renderCards();let msg=document.getElementById("friendTalk");msg.textContent="Tap a friend to say hello, give a hug, or choose an adventure buddy.";}
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
window.addEventListener("pagehide",stop);
window.EzraFriends={friends:FRIENDS,get,select,hello,stop,get selected(){return selected}};
})();
