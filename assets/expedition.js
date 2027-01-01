/* EzraWorld Expedition Passport. Pure progress reads; no new storage, purchases, or reward pressure. */
(function (root) {
  "use strict";
  const n = v => Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : 0;
  const truth = v => v ? 1 : 0;
  const done = (s, i) => truth(s.levels && s.levels[i] && s.levels[i].done);
  const countCoins = s => (Array.isArray(s.levels) ? s.levels : []).reduce((sum,l) => sum + Object.values(l && l.coins || {}).filter(Boolean).length,0);
  const missions = [
    {id:"friends",icon:"🦖",title:"Meet the island",desc:"Say hi to Chomper, charge your lantern at the campfire, and hug Elephee.",goal:3,at:0,value:s=>truth(s.tut&&s.tut.chomper)+truth(s.tut&&s.tut.camp)+truth(s.tut&&s.tut.hug)},
    {id:"treasure",icon:"🎁",title:"Treasure hunter",desc:"Find a gift box and solve its little puzzle.",goal:1,at:0,value:s=>n(s.totals&&s.totals.gifts)},
    {id:"coins",icon:"🪙",title:"Golden collector",desc:"Collect 10 coins while exploring. Spending coins never removes this badge.",goal:10,at:0,value:countCoins},
    {id:"meadow",icon:"🌼",title:"Meadow explorer",desc:"Finish the Sunny Meadow trail with Chomper.",goal:1,at:1,value:s=>done(s,1)},
    {id:"builder",icon:"🧱",title:"Little builder",desc:"Place five blocks anywhere you are allowed to build.",goal:5,at:0,value:s=>n(s.totals&&s.totals.blocks)},
    {id:"kind",icon:"🍬",title:"Kindness keeper",desc:"Find and return five of Mommy Bear's lost candies.",goal:5,at:0,value:s=>n(s.home&&s.home.candyReturned)},
    {id:"clouds",icon:"☁️",title:"Cloud climber",desc:"Finish the Clouds Map trail after Sunny Meadow.",goal:1,at:2,value:s=>done(s,2)},
    {id:"wind",icon:"🍃",title:"Wind adventurer",desc:"Finish Wind Swirl Gazebo after the Clouds Map.",goal:1,at:3,value:s=>done(s,3)}
  ];
  function hash(str) { let h=0x811c9dc5; for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;} return ("00000000"+h.toString(16)).slice(-8); }
  function read() {
    for (const k of ["main","backup1","backup2","snapshot"]) {
      try { const w=JSON.parse(localStorage.getItem("ezraWorld.v1."+k)); if(w && w.app==="EzraWorld" && w.v===1 && typeof w.body==="string" && hash(w.body)===w.sum) { const s=JSON.parse(w.body); if(s.version===1&&Array.isArray(s.levels)&&Array.isArray(s.book))return s; } }catch(e){}
    }
    return {};
  }
  function get(s) {
    s=s||{};
    const items=missions.map(m=>{const progress=Math.min(m.goal,Math.floor(n(m.value(s)))); return {...m,progress,complete:progress>=m.goal,available:m.at===0||m.at<n(s.unlocked||1)};});
    // One suggested next objective; every available mission can be finished in any order.
    const next=items.find(m=>!m.complete&&m.available)||items.find(m=>!m.complete)||null;
    return {items,next,earned:items.filter(m=>m.complete).length,total:items.length};
  }
  function html(s) {
    const {items}=get(s);
    return items.map(m=>'<article class="ex-mission '+(m.complete?'ex-done':'')+'"><span class="ex-icon" aria-hidden="true">'+m.icon+'</span><div class="ex-detail"><strong>'+m.title+'</strong><p>'+m.desc+'</p><div class="ex-meter" role="progressbar" aria-label="'+m.title+'" aria-valuemin="0" aria-valuemax="'+m.goal+'" aria-valuenow="'+m.progress+'"><i style="width:'+Math.round(100*m.progress/m.goal)+'%"></i></div></div><span class="ex-status">'+(m.complete?'Earned':(!m.available?'Trail locked':m.progress+' / '+m.goal))+'</span></article>').join('');
  }
  root.EZExpedition={get,read,html};
})(window);
