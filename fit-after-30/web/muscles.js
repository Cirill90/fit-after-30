'use strict';

// Vereinfachte, eigenständige Muskelkarte. Sie zeigt Gruppen, keine Muskelfasern oder Messwerte.
window.MuscleMap=(()=>{
 const labels={shoulders:'Schultern',chest:'Brust',biceps:'Bizeps',triceps:'Trizeps',upper_back:'Oberer Rücken',core:'Bauch & Rumpf',hip_flexors:'Hüftbeuger',quads:'Vorderseite Oberschenkel',hamstrings:'Rückseite Oberschenkel',glutes:'Gesäss',calves:'Waden'};
 const exercises={
  arms:{primary:['shoulders'],secondary:['upper_back'],mode:'mobility'},
  march:{primary:['hip_flexors','quads'],secondary:['calves','glutes'],mode:'warmup'},
  jump:{primary:['quads','glutes','calves'],secondary:['shoulders','core']},
  squat:{primary:['quads','glutes'],secondary:['hamstrings','core']},
  pushup:{primary:['chest','triceps'],secondary:['shoulders','core']},
  fullpushup:{primary:['chest','triceps'],secondary:['shoulders','core']},
  plank:{primary:['core'],secondary:['shoulders','glutes']},
  bridge:{primary:['glutes','hamstrings'],secondary:['core']},
  climber:{primary:['hip_flexors','core'],secondary:['shoulders','quads']},
  stretch:{primary:['shoulders','upper_back'],secondary:['chest'],mode:'mobility'},
  raise:{primary:['shoulders'],secondary:['upper_back']},
  legraise:{primary:['hip_flexors'],secondary:['core']},
  calfraise:{primary:['calves'],secondary:['quads','glutes']},
  sidestep:{primary:['glutes','quads'],secondary:['calves','core'],mode:'warmup'},
  kneelift:{primary:['hip_flexors','quads'],secondary:['core','calves'],mode:'warmup'},
  heelkick:{primary:['hamstrings'],secondary:['calves','glutes'],mode:'warmup'},
  hiphinge:{primary:['glutes','hamstrings'],secondary:['core']},
  reverselunge:{primary:['quads','glutes'],secondary:['hamstrings','core']},
  sidelunge:{primary:['quads','glutes'],secondary:['hamstrings','core']},
  kickback:{primary:['glutes'],secondary:['hamstrings','core']},
  abduction:{primary:['glutes'],secondary:['core']},
  frontraise:{primary:['shoulders'],secondary:['upper_back']},
  overheadreach:{primary:['shoulders'],secondary:['upper_back'],mode:'mobility'},
  shoulderroll:{primary:['shoulders','upper_back'],secondary:[],mode:'mobility'},
  sidebend:{primary:['core'],secondary:['upper_back'],mode:'mobility'},
  chestopen:{primary:['chest','shoulders'],secondary:['upper_back'],mode:'mobility'},
  bicepcurl:{primary:['biceps'],secondary:['shoulders']},
  deadbug:{primary:['core'],secondary:['hip_flexors','shoulders']},
  birddog:{primary:['core','glutes'],secondary:['shoulders','upper_back']},
  hamstretch:{primary:['hamstrings'],secondary:['calves','glutes'],mode:'mobility'},
  dbsquat:{primary:['quads','glutes'],secondary:['core','hamstrings']},
  dbrdl:{primary:['hamstrings','glutes'],secondary:['core','upper_back']},
  dblunge:{primary:['quads','glutes'],secondary:['hamstrings','core']},
  dbbridge:{primary:['glutes','hamstrings'],secondary:['core']},
  dbrow:{primary:['upper_back'],secondary:['biceps','core']},
  dbpress:{primary:['shoulders'],secondary:['triceps','core']},
  dbcurl:{primary:['biceps'],secondary:['shoulders']},
  dbmarch:{primary:['core'],secondary:['shoulders','glutes']},
  dbfloorpress:{primary:['chest'],secondary:['triceps','shoulders']},
  dbonerow:{primary:['upper_back'],secondary:['biceps','core']},
  dblateralraise:{primary:['shoulders'],secondary:['upper_back']},
  dbhammercurl:{primary:['biceps'],secondary:['upper_back']},
  stepup:{primary:['quads','glutes'],secondary:['hamstrings','calves','core']},
  dbsingleleg:{primary:['hamstrings','glutes'],secondary:['core','calves']},
  sumosquat:{primary:['quads','glutes'],secondary:['hamstrings','core']},
  sideplank:{primary:['core'],secondary:['shoulders','glutes']},
  reversecrunch:{primary:['core'],secondary:['hip_flexors']},
  bridgemarch:{primary:['glutes'],secondary:['hamstrings','core']},
  sidelegraise:{primary:['glutes'],secondary:['core']},
  firehydrant:{primary:['glutes'],secondary:['core']},
  wallsit:{primary:['quads'],secondary:['glutes','core']},
  singlecalfraise:{primary:['calves'],secondary:['glutes','core']}
 };
 const base=`<circle cx="70" cy="27" r="17"/><path d="M60 43h20l4 13H56z"/><path d="M51 55Q70 48 89 55l9 27-9 68q-19 10-38 0l-9-68z"/><path d="M48 58 35 61 26 86 17 123 27 130 41 91 52 73zM92 58l13 3 9 25 9 37-10 7-14-39-11-18z"/><path d="M51 150 69 155l-5 60-4 34-15 1-2-38 2-36zM89 150l-18 5 5 60 4 34 15 1 2-38-2-36z"/><path d="M44 247h17l1 8-24 2zM79 247h17l6 10-24-2z"/>`;
 const front=[
  ['shoulders','<path d="M47 59q-13-1-17 19l13 8 11-20zM93 59q13-1 17 19l-13 8-11-20z"/>'],
  ['chest','<path d="M54 66q8-3 15 1v28l-19-7zM86 66q-8-3-15 1v28l19-7z"/>'],
  ['biceps','<path d="M29 82 42 86l-7 23-11-4zM111 82 98 86l7 23 11-4z"/>'],
  ['core','<path d="M55 99h30l-3 48q-12 5-24 0zM49 96l6 3 3 48-7-4-6-49zM91 96l-6 3-3 48 7-4 6-49z"/>'],
  ['hip_flexors','<path d="M55 151q7 3 14 3l-4 16-15-5zM85 151q-7 3-14 3l4 16 15-5z"/>'],
  ['quads','<path d="M49 169 66 172l-4 40-15-4zM91 169 74 172l4 40 15-4z"/>'],
  ['calves','<path d="M48 217 61 218l-2 27-11 1zM92 217 79 218l2 27 11 1z"/>']
 ];
 const back=[
  ['shoulders','<path d="M47 59q-13-1-17 19l13 8 11-20zM93 59q13-1 17 19l-13 8-11-20z"/>'],
  ['upper_back','<path d="M54 67 70 77l16-10 8 22-24 29-24-29z"/>'],
  ['triceps','<path d="M29 82 42 86l-7 23-11-4zM111 82 98 86l7 23 11-4z"/>'],
  ['core','<path d="M52 116 70 120l18-4-5 32q-13 6-26 0z"/>'],
  ['glutes','<path d="M51 151q9 4 18 4v18q-12 4-22-3zM89 151q-9 4-18 4v18q12 4 22-3z"/>'],
  ['hamstrings','<path d="M48 174 66 176l-4 37-15-4zM92 174 74 176l4 37 15-4z"/>'],
  ['calves','<path d="M48 217 61 218l-2 27-11 1zM92 217 79 218l2 27 11 1z"/>']
 ];
 function figure(side,item){
  const shapes=(side==='front'?front:back).map(([key,svg])=>`<g class="muscle-zone ${item.primary.includes(key)?'primary':item.secondary.includes(key)?'secondary':''}">${svg}</g>`).join('');
  return `<div class="muscle-view"><svg viewBox="0 0 140 265" role="img" aria-label="${side==='front'?tr('Muskelansicht von vorn'):tr('Muskelansicht von hinten')}"><g class="muscle-body">${base}</g>${shapes}<path class="muscle-center" d="M70 97v51"/></svg><span>${side==='front'?tr('Vorne'):tr('Hinten')}</span></div>`;
 }
 function chips(ids,kind){return ids.map(id=>`<span class="muscle-chip ${kind}"><i aria-hidden="true"></i>${tr(labels[id])}</span>`).join('')}
 function render(id){
  const item=exercises[id];if(!item)return '<p class="hint">'+tr('Für diese Übung liegt noch keine Muskelansicht vor.')+'</p>';
  const mobility=item.mode==='mobility',warmup=item.mode==='warmup';
  const heading=mobility?tr('Mobilisierte Bereiche'):warmup?tr('Vor allem in Bewegung'):tr('Hauptsächlich beansprucht');
  return `<div class="muscle-panel"><div class="muscle-figures">${figure('front',item)}${figure('back',item)}</div><div class="muscle-key"><span><i class="primary"></i>${mobility?tr('Bewegter Bereich'):tr('Hauptbereich')}</span><span><i class="secondary"></i>${tr('Unterstützend')}</span></div><div class="muscle-group"><h3>${heading}</h3><div class="muscle-chips">${chips(item.primary,'primary')}</div></div>${item.secondary.length?`<div class="muscle-group"><h3>${tr('Unterstützend')}</h3><div class="muscle-chips">${chips(item.secondary,'secondary')}</div></div>`:''}<p class="muscle-note">${tr('Schematische Orientierung. Welche Muskeln wie stark arbeiten, hängt von Ausführung und Körperbau ab.')}</p></div>`;
 }
 return {render,exercises,labels};
})();
