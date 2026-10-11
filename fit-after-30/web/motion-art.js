'use strict';
// Original Higgsfield clips from 0.62 take priority over local 3D sprites.
// Map only matching movements: the old high plank is not today's forearm plank.
window.MotionArt=(()=>{
 const originals={raise:'raise',legraise:'legraise',arms:'arms',march:'march',jump:'jump',squat:'squat',kneepushup:'kneepushup',bridge:'bridge',climber:'climber',stretch:'stretch',coffee:'coffee',stand:'stand'};
 const added={calfraise:'calfraise',plank:'forearmplank',frontraise:'frontraise',bicepcurl:'bicepcurl',deadbug:'deadbug',birddog:'birddog',sidestep:'sidestep',kneelift:'kneelift',heelkick:'heelkick',overheadreach:'overheadreach',reverselunge:'reverselunge',sidelunge:'sidelunge',abduction:'abduction',chestopen:'chestopen',sidebend:'sidebend',hiphinge:'hiphinge',kickback:'kickback',pushup:'pushup',hamstretch:'hamstretch',shoulderroll:'shoulderroll',dbsquat:'dbsquat',dbrdl:'dbrdl',dblunge:'dblunge',dbbridge:'dbbridge',dbrow:'dbrow',dbpress:'dbpress',dbcurl:'dbcurl',dbmarch:'dbmarch',dbfloorpress:'dbfloorpress',dbonerow:'dbonerow',dblateralraise:'dblateralraise',dbhammercurl:'dbhammercurl',stepup:'stepup',dbsingleleg:'dbsingleleg',sumosquat:'sumosquat',sideplank:'sideplank',reversecrunch:'reversecrunch',bridgemarch:'bridgemarch',sidelegraise:'sidelegraise',firehydrant:'firehydrant',wallsit:'wallsit',singlecalfraise:'singlecalfraise'};
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function render(kind,dark=false,label=''){
  const file=added[kind]||originals[kind];
  if(!file)return '<div class="art motion-missing">'+tr('Animation noch nicht verfügbar')+'</div>';
  const base='assets/motion/'+file;
  const media=window.MotionSrc||{};
  return `<video class="art motion-video" data-ex="${escape(kind)}" data-src="${media[file+'.mp4']||base+'.mp4'}" poster="${media[file+'.jpg']||base+'.jpg'}" muted loop playsinline preload="none" aria-label="${escape(label?tr('Bewegungsablauf: {name}',{name:label}):tr('Übungsanimation mit dem Trainer'))}"></video>`;
 }
 // Standbild für gesperrte Übungen (lädt kein Video)
 function poster(kind){const file=added[kind]||originals[kind]||'stand',media=window.MotionSrc||{};return media[file+'.jpg']||'assets/motion/'+file+'.jpg'}
 return {render,poster,originals,added};
})();
