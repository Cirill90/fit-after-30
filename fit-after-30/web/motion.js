'use strict';
// Jede Ansicht lädt nur die eine gerade sichtbare Animation. Die übrigen zeigen Standbilder.
(()=>{
 const active=new Set();
 const prefersLess=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
 function eligible(v){
  if(!v.isConnected||document.hidden||document.body.classList.contains('reduce-motion')||prefersLess&&prefersLess.matches)return false;
  if(v.closest('.paused'))return false;
  const sheet=document.querySelector('#overlay .sheet');
  if(sheet)return !!v.closest('.sheet');
  return !!v.closest('.session')||!!v.closest('.detail-visual');
 }
 function update(){
  const nodes=[...document.querySelectorAll('video.motion-video')];
  for(const v of active)if(!nodes.includes(v)){v.pause();active.delete(v)}
  for(const v of nodes){
   if(eligible(v)){
    if(!v.getAttribute('src'))v.src=v.dataset.src;
    active.add(v);
    if(v.paused)v.play().catch(()=>{});
   }else if(!v.paused)v.pause();
  }
 }
 document.addEventListener('visibilitychange',update);
 document.addEventListener('click',()=>setTimeout(update,0));
 setInterval(update,350);
 requestAnimationFrame(update);
})();
