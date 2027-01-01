(function () {
  function run() {
    const data=EZExpedition.read(), p=EZExpedition.get(data), next=p.next;
    const title=document.getElementById('ewNextTitle'), desc=document.getElementById('ewNextDesc');
    title.textContent=next?next.icon+' '+next.title:'🏆 Island champion!';
    desc.textContent=next?next.desc:'You have collected every expedition badge. Explore, build, and revisit any favorite trail.';
    const status=document.getElementById('ewProgressNum');
    status.textContent=p.earned+' of '+p.total+' badges';
    const meter=document.getElementById('ewProgress');
    meter.setAttribute('aria-valuenow',p.earned);meter.setAttribute('aria-valuemax',p.total);
    meter.firstElementChild.style.width=(100*p.earned/p.total)+'%';
    if(data.pos||(data.tut&&data.tut.chomper)||data.book&&data.book.length)document.getElementById('ewPlay').textContent='Continue adventure';
    document.querySelectorAll('#friends figure').forEach(f=>{if(f.dataset.ewKeyboard)return;f.dataset.ewKeyboard='1';f.tabIndex=0;f.setAttribute('role','button');f.setAttribute('aria-label','Say hello to '+(f.querySelector('figcaption')||{}).textContent);f.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f.click();}});});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
  window.addEventListener('pageshow',run);
})();
