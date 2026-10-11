'use strict';
// Motivation und Hinweise für die kostenlose Version (ab 0.95):
//  - Tagesserie (Streak): zählt Tage mit mindestens einem abgeschlossenen Training in Folge. Jeder Serientag bringt
//    10 Diamanten. Mit Diamanten kauft man Serienschutz (Streak-Freeze); verpasste Tage werden beim nächsten Öffnen
//    automatisch damit überbrückt, solange genug Schutz vorhanden ist.
//  - Plus-Hinweis: erscheint für kostenlose Nutzer ab und zu beim Öffnen der App (frühestens beim 3. Start, danach
//    höchstens alle 3 Tage).
//  - Plus-Workout mit Werbevideo einmal freischalten: gilt für dieses Workout bis Mitternacht, höchstens 3 pro Tag.
// Alles wird lokal gespeichert. Diamanten haben keinen Geldwert und lassen sich nicht kaufen.
window.Engage=(()=>{
 const DIAMONDS_PER_DAY=10,FREEZE_PRICE=20,FREEZE_MAX=3;
 const PROMO_MIN_OPENS=3,PROMO_EVERY_MS=3*24*3600*1000,AD_PASSES_PER_DAY=3;
 const DAY_RE=/^\d{4}-\d{2}-\d{2}$/;
 const ads=()=>window.AndroidAds||null;
 const dayStr=d=>localDate(d);
 const addDays=(s,n)=>{const [y,m,d]=s.split('-').map(Number);return dayStr(new Date(y,m-1,d+n))};

 // ---------- Speicher bereinigen (wird von load() in app.js benutzt)
 const days=(a,max)=>Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&DAY_RE.test(x)))].sort().slice(-max):[];
 const int=(v,max)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
 function cleanStreak(s){s=s&&typeof s==='object'?s:{};return {diamonds:int(s.diamonds,1e6),freezes:int(s.freezes,FREEZE_MAX),frozen:days(s.frozen,120),rewarded:days(s.rewarded,120),best:int(s.best,1e5),checked:typeof s.checked==='string'&&DAY_RE.test(s.checked)?s.checked:''}}
 function cleanPromo(p){p=p&&typeof p==='object'?p:{};return {opens:int(p.opens,1e6),lastShown:Number(p.lastShown)||0,variant:int(p.variant,1)}}
 function cleanPasses(p){p=p&&typeof p==='object'?p:{};const out={};for(const [k,v] of Object.entries(p))if(typeof k==='string'&&k.length<80&&typeof v==='string'&&DAY_RE.test(v))out[k]=v;return out}

 // ---------- Tagesserie
 const trained=()=>new Set(state.history.map(h=>h.date));
 const frozen=()=>new Set(state.streak.frozen);
 // Länge der Serie: Trainingstage in Folge bis heute; heute ohne Training unterbricht (noch) nicht,
 // Tage mit Serienschutz überbrücken, zählen aber nicht mit.
 function current(){const t=trained(),f=frozen();let d=today(),n=0;if(!t.has(d))d=addDays(d,-1);
  for(let i=0;i<2000;i++){if(t.has(d))n++;else if(!f.has(d))break;d=addDays(d,-1)}return n}
 const trainedToday=()=>trained().has(today());
 // Letzter Tag vor heute, an dem trainiert oder geschützt wurde
 function lastActive(){const t=trained(),f=frozen();let d=addDays(today(),-1);for(let i=0;i<400;i++){if(t.has(d)||f.has(d))return d;d=addDays(d,-1)}return null}
 // Verpasste Tage automatisch mit Serienschutz überbrücken (nur wenn der Schutz für alle Lücken reicht)
 function autoFreeze(){const s=state.streak,t=today();if(s.checked===t)return 0;s.checked=t;
  const last=lastActive();let used=0;
  if(last){
   const gap=[];for(let d=addDays(last,1);d<t;d=addDays(d,1))gap.push(d);
   if(gap.length&&gap.length<=s.freezes){s.freezes-=gap.length;s.frozen=days([...s.frozen,...gap],120);used=gap.length}
  }
  s.best=Math.max(s.best,current());save();
  if(used)setTimeout(()=>toast(used===1?tr('❄ Dein Serienschutz hat gestern überbrückt'):tr('❄ {n} Tage mit Serienschutz überbrückt',{n:used})),600);
  return used}
 // Nach einem abgeschlossenen Training: einmal pro Tag Diamanten gutschreiben
 function reward(){const s=state.streak,t=today();if(s.rewarded.includes(t))return 0;
  s.diamonds+=DIAMONDS_PER_DAY;s.rewarded=days([...s.rewarded,t],120);s.best=Math.max(s.best,current());save();return DIAMONDS_PER_DAY}
 function buyFreeze(){const s=state.streak;
  if(s.freezes>=FREEZE_MAX){toast(tr('Du hast schon {n} Serienschutz auf Vorrat',{n:FREEZE_MAX}));return false}
  if(s.diamonds<FREEZE_PRICE){toast(tr('Dir fehlen noch {n} Diamanten',{n:FREEZE_PRICE-s.diamonds}));return false}
  s.diamonds-=FREEZE_PRICE;s.freezes++;save();render();toast(tr('❄ Serienschutz gekauft'));return true}

 // ---------- Grafiken
 const flame=(n,size=150)=>`<svg class="streak-flame" viewBox="0 0 120 140" width="${size}" height="${size*140/120}" aria-hidden="true"><defs><linearGradient id="fl-o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a6e"/><stop offset="1" stop-color="#ff3b52"/></linearGradient><linearGradient id="fl-i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7d8a"/><stop offset="1" stop-color="#ff9aa2"/></linearGradient></defs><path d="M60 4c6 22 30 34 38 58 9 26-4 60-38 70C26 122 13 88 22 62c3-9 8-16 13-22 1 10 5 17 11 20-2-22 4-40 14-56z" fill="url(#fl-o)"/><path d="M60 58c14 10 24 22 22 40-2 16-12 26-22 28-12-2-22-12-22-28 0-17 10-30 22-40z" fill="url(#fl-i)"/><text x="60" y="108" text-anchor="middle" font-size="${n>99?30:38}" font-weight="900" fill="#fff" font-family="inherit">${n}</text></svg>`;
 const gem=(cls='gem')=>`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z" fill="#35c3ff"/><path d="M2 9h20L12 21z" fill="#1e9be6"/><path d="M9 3 7.5 9 12 21 16.5 9 15 3" fill="none" stroke="#bfefff" stroke-width="1"/></svg>`;
 const ice=()=>`<svg class="ice" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M4 6l16 12M20 6 4 18M9 3l3 3 3-3M9 21l3-3 3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

 // Kleine Anzeige im Kopfbereich
 function badge(){const n=current(),on=trainedToday();return `<button class="streak-pill ${on?'on':''}" data-action="streak" aria-label="${tr('Tagesserie: {n} Tage',{n})}">${flame(n,20).replace(/<text[\s\S]*?<\/text>/,'')}<b>${n}</b></button>`}

 function streakPage(){const s=state.streak,n=current(),t=trained(),f=frozen(),tt=today(),on=trainedToday();
  const wk=weekDates().map(d=>{const k=dayStr(d),st=t.has(k)?'done':f.has(k)?'frozen':'';return `<div class="streak-day ${st} ${k===tt?'today':''}"><span>${I18N.day(d.getDay(),true)}</span><b>${st==='done'?icon('check'):st==='frozen'?ice():d.getDate()}</b></div>`}).join('');
  const msg=n===0?tr('Es ist Zeit, deine Serie zu starten. Schon ein kurzes Training zählt.'):on?tr('Stark! Heute ist geschafft. Morgen geht es weiter mit Tag {n}.',{n:n+1}):n===1?tr('Trainiere heute, damit deine Serie von 1 Tag weiterläuft.'):tr('Trainiere heute, damit deine Serie von {n} Tagen weiterläuft.',{n});
  const canBuy=s.freezes<FREEZE_MAX&&s.diamonds>=FREEZE_PRICE;
  return `<div class="topbar"><button class="icon-btn" data-action="back" aria-label="${tr('Zurück')}">${icon('back')}</button><span class="eyebrow">${tr('DEINE SERIE')}</span><span class="topbar-spacer"></span></div><div class="screen streak-screen">
   <div class="streak-hero">${flame(n)}<h1>${tr('Tagesserie')}</h1>${s.best>n?`<p class="sub">${tr('Deine beste Serie: {n} Tage',{n:s.best})}</p>`:''}</div>
   <div class="streak-week card">${wk}</div><p class="streak-msg">${msg}</p>
   <div class="streak-wallet card"><div class="wallet-row">${gem()}<span><strong>${s.diamonds}</strong> ${tr('Diamanten')}</span></div><div class="wallet-row">${ice()}<span><strong>${s.freezes}</strong> / ${FREEZE_MAX} ${tr('Serienschutz')}</span></div>
    <button class="secondary full-width" data-action="buy-freeze" ${canBuy?'':'disabled'}>${ice()} ${tr('Serienschutz kaufen')} · ${FREEZE_PRICE} ${gem('gem inline')}</button>
    <p class="hint">${s.freezes>=FREEZE_MAX?tr('Dein Vorrat ist voll.'):s.diamonds<FREEZE_PRICE?tr('Noch {n} Diamanten bis zum nächsten Serienschutz.',{n:FREEZE_PRICE-s.diamonds}):tr('Ein Serienschutz überbrückt einen trainingsfreien Tag.')}</p></div>
   <div class="streak-how"><h3>${tr('So funktioniert’s')}</h3><p>${icon('check')} ${tr('Jeder Tag mit mindestens einem abgeschlossenen Training verlängert deine Serie und bringt dir {n} Diamanten.',{n:DIAMONDS_PER_DAY})}</p><p>${ice()} ${tr('Ruhetage gehören zum Training. Hast du Serienschutz auf Vorrat, überbrückt er verpasste Tage automatisch, sobald du die App wieder öffnest.')}</p><p>${gem()} ${tr('Diamanten sammelst du nur durch Training. Sie lassen sich nicht kaufen.')}</p></div>
   ${on?'':`<button class="primary" data-action="streak-start">${tr('Workout starten')} ${icon('arrow')}</button>`}</div>`}

 // ---------- Plus-Hinweis für kostenlose Nutzer
 function promoDue(){const p=state.promo;return state.onboarded&&!Premium.active()&&p.opens>=PROMO_MIN_OPENS&&Date.now()-p.lastShown>=PROMO_EVERY_MS}
 // Profil speichert 'Mann'/'Frau'; bei anderen Angaben wechseln sich beide Fotos ab
 function promoImage(){const g=state.profile.gender;const v=g==='Frau'?1:g==='Mann'?0:state.promo.variant;const f=v?'plus-frau.webp':'plus-mann.webp';return (window.PromoSrc&&window.PromoSrc[f])||'assets/promo/'+f}
 function showPromo(){const p=state.promo;p.lastShown=Date.now();p.variant=p.variant?0:1;save();
  const plan=Premium.plan('yearly'),total=typeof exercises!=='undefined'?exercises.length:38;
  $('#overlay').innerHTML=`<div class="promo-backdrop"><section class="promo" role="dialog" aria-modal="true" aria-label="Fit After 30 Plus"><button class="promo-close" data-action="promo-close" aria-label="${tr('Schliessen')}">${icon('close')}</button><img class="promo-person" src="${promoImage()}" alt="" decoding="async"><div class="promo-panel"><span class="promo-spark s1">✦</span><span class="promo-spark s2">✦</span><span class="promo-spark s3">✦</span><h2>${tr('Hol dir alle {n} Übungen!',{n:total})}</h2><p>${tr('Mit Plus trainierst du ohne Grenzen: alle Pläne, Kurzhanteln und neue Inhalte.')}</p><button class="promo-cta" data-action="promo-open">${plan.trial?tr('7 Tage gratis testen'):tr('Plus ansehen')}</button><small>${plan.trial?tr('danach {price} pro Jahr · jederzeit kündbar',{price:esc(plan.price)}):tr('Monatlich, jährlich oder einmalig')}</small></div></section></div>`}
 // Beim Start: Öffnungen zählen und bei Bedarf den Hinweis zeigen (nicht über einem anderen Fenster)
 function onStart(){state.promo.opens++;save();autoFreeze();
  if(promoDue())setTimeout(()=>{if(promoDue()&&page==='home'&&!$('#overlay').innerHTML)showPromo()},1400)}

 // ---------- Plus-Workout mit Werbevideo freischalten
 const hasPass=w=>!!w&&state.passes[w.id]===today();
 const passesToday=()=>Object.values(state.passes).filter(d=>d===today()).length;
 const adsReady=()=>{try{return !!(ads()&&ads().available())}catch{return false}};
 function lockedSheet(w){const plan=Premium.plan('yearly'),left=AD_PASSES_PER_DAY-passesToday();
  if(ads())try{ads().load()}catch{}
  sheet(tr('Plus-Workout freischalten'),`<div class="unlock-icon">${icon('play')}<span>${icon('lock')}</span></div><p class="unlock-copy">${left>0?tr('Sieh dir ein kurzes Video an und trainiere dieses Workout heute einmal gratis.'):tr('Für heute hast du alle Gratis-Freischaltungen genutzt. Morgen geht es wieder.')}</p>
   ${left>0?`<button class="primary ad-btn" data-action="watch-ad" data-id="${esc(w.id)}">${icon('play')} ${tr('Werbung ansehen')}<em>AD</em></button><div class="or-divider"><span>${tr('oder')}</span></div>`:''}
   <button class="plus-btn" data-action="premium-locked-open" data-id="${esc(w.id)}">${tr('✦ Plus-Vorteile nutzen')}</button>
   <p class="hint unlock-legal">${plan.trial?tr('7 Tage gratis, danach {price} pro Jahr. Jederzeit kündbar.',{price:esc(plan.price)}):tr('Monatlich, jährlich oder einmalig.')}</p>`)}
 let adFor=null;
 function watchAd(id){if(passesToday()>=AD_PASSES_PER_DAY){toast(tr('Für heute sind alle Gratis-Freischaltungen genutzt'));return}
  if(!ads()){toast(tr('Werbevideos gibt es nur in der Android-App'));return}
  if(!adsReady()){try{ads().load()}catch{}toast(tr('Das Video wird geladen. Bitte versuche es gleich noch einmal.'));return}
  adFor=id;try{ads().show()}catch{adFor=null;toast(tr('Das Video konnte nicht gestartet werden'))}}
 // Rückmeldungen der Android-Brücke "AndroidAds"
 window.onAdUpdate=json=>{let m;try{m=typeof json==='string'?JSON.parse(json):json}catch{return}
  if(m.type==='reward'&&adFor){state.passes={...cleanPasses(state.passes),[adFor]:today()};save();const id=adFor;adFor=null;closeSheet();toast(tr('Freigeschaltet: heute einmal gratis'));if(typeof openWorkout==='function'){openWorkout(id);start()}return}
  if(m.type==='closed'){adFor=null;return}
  if(m.type==='error'){adFor=null;toast(m.message?tr(m.message):tr('Gerade ist kein Video verfügbar'))}};

 return {DIAMONDS_PER_DAY,FREEZE_PRICE,FREEZE_MAX,cleanStreak,cleanPromo,cleanPasses,current,trainedToday,autoFreeze,reward,buyFreeze,badge,page:streakPage,flame,gem,
  promoDue,showPromo,onStart,hasPass,passesToday,lockedSheet,watchAd};
})();
