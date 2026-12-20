(()=>{
 const film=document.getElementById('film'),role=document.getElementById('role13');
 const cards=[...document.querySelectorAll('[data-kind]')];
 document.getElementById('select13').hidden=false;
 function render(){
  for(const c of cards)c.hidden=!!role.value&&c.dataset.kind!==role.value;
  document.getElementById('num13').textContent=cards.filter(c=>!c.hidden).length+' of '+cards.length;
 }
 role.onchange=render;render();
 for(const b of document.querySelectorAll('[data-sec]'))b.onclick=()=>{film.currentTime=Number(b.dataset.sec);film.scrollIntoView({block:'center'});film.play().catch(()=>film.focus())};
 film.addEventListener('play',()=>window.mkTrack?.('showreel_play'),{once:true});
 film.addEventListener('ended',()=>window.mkTrack?.('showreel_finish'),{once:true});
})();
