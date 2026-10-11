'use strict';
// Fit After 30 Plus: kostenlose Übungen, Sperrlogik und Anbindung an Google Play Billing und Supabase.
// Regeln (ab 0.94):
//  - Abo (monatlich/jährlich) nur mit Konto. Google Play speichert die Konto-Kennung am Kauf; ohne Anmeldung oder mit
//    einem anderen Konto schaltet ein Abo nichts frei.
//  - Lifetime auch ohne Konto. Meldet man sich später an, wird der Kauf mit dem Konto verknüpft.
//  - Angemeldet werden Käufe über die Edge Function verify-play-purchase serverseitig geprüft; der Plus-Status des
//    Kontos (Tabelle entitlements) gilt auch auf anderen Geräten.
// Gespeichert wird der letzte bekannte Stand, damit Plus auch offline beim Start sichtbar ist.
window.Premium=(()=>{
 // 18 kostenlose Übungen: decken alle Einsteigerpläne ab (12 von 20 Plänen bleiben kostenlos)
 const FREE=new Set(['march','arms','squat','pushup','bridge','plank','stretch','legraise','climber','raise','shoulderroll','sidestep','kneelift','calfraise','chestopen','hamstretch','heelkick','sidebend']);
 // Standardpreise, falls Google Play (noch) keine Produktdaten liefert; echte Preise kommen aus der Play Console
 const PLANS={
  yearly:{label:'Jährlich',price:'',unit:'pro Jahr',note:'Google Play zeigt den Preis in deiner Landeswährung an',badge:'Beliebt · spart 49 %',trial:true},
  monthly:{label:'Monatlich',price:'',unit:'pro Monat',note:'jederzeit kündbar'},
  lifetime:{label:'Lifetime',price:'',unit:'einmalig',note:'einmal bezahlen, dauerhaft nutzen'}
 };
 const SUB='plus',LIFETIME='plus_lifetime';
 const cfg=()=>window.APP_CONFIG||{};
 const bridge=()=>window.AndroidBilling||null;
 let products=null,pending=false,busy=false,billingError='',pendingPlan=null;
 const rejected=new Set();   // Käufe, die laut Server zu einem anderen Konto gehören
 let syncing=null,again=false;

 const P=()=>state.premium;
 const uid=()=>state.account&&state.account.user?state.account.user.id:null;
 const isSub=id=>id==='monthly'||id==='yearly';
 const active=()=>!!(P()&&P().active);
 const exerciseLocked=id=>!active()&&!FREE.has(id);
 const workoutLocked=w=>!!w&&!active()&&(!!w.premium||sequence(w).some(e=>!FREE.has(e.id)));
 const lockedIn=w=>active()?[]:sequence(w).filter(e=>!FREE.has(e.id));
 // Kaufen ist nur in der Android-App mit Google Play möglich; der Testmodus ersetzt das in Vorschau und Entwicklung
 const canBuy=()=>!!(bridge()&&bridge().available&&bridge().available());
 const testMode=()=>cfg().billingTestMode===true;
 // Preise werden aus Google Play übernommen und dort nach dem Play-Store-Land lokalisiert.
 const plan=id=>{const p={...PLANS[id]},live=products&&products[id];p.label=tr(p.label);p.unit=tr(p.unit);p.note=tr(p.note);if(p.badge)p.badge=tr(p.badge);p.price=live&&live.price?live.price:tr('Preis in Google Play');if(id==='yearly'&&live&&live.price){p.trial=!!live.trial;p.note=tr('jährlich abgerechnet')}return p};
 // Meldungen der Android-Brücke kommen auf Deutsch und werden hier übersetzt
 const nativeMessage=msg=>{const c=/\(Code (-?\d+)\)/.exec(msg);return c?tr('Der Kauf konnte nicht abgeschlossen werden (Code {code}).',{code:c[1]}):tr(msg)};

 // ---------- Plus-Status aus allen Quellen bestimmen
 function evaluate({quiet=false}={}){
  const p=P(),me=uid();
  let best=null;
  const take=(plan,source)=>{if(!best||(plan==='lifetime'&&best.plan!=='lifetime'))best={plan,source}};
  for(const x of p.play||[]){
   if(x.product===LIFETIME)take('lifetime','play');
   // Abos werden ausschliesslich durch die serverseitig geprüfte Berechtigung aktiviert.
   // Die lokale Play-Meldung löst den Abgleich aus, schaltet aber allein nichts frei.
  }
  const s=p.server;
  if(me&&s&&s.user===me&&s.active&&(!s.expires_at||Date.parse(s.expires_at)>Date.now()))take(s.plan||'subscription','server');
  if(testMode()&&p.test&&(p.test==='lifetime'||me))take(p.test,'test');
  const was=active();
  state.premium={...p,active:!!best,plan:best?best.plan:null,source:best?best.source:null,checkedAt:Date.now()};
  save();
  if(!quiet&&!was&&active())toast(tr('Willkommen bei Fit After 30 Plus'));
  if(!quiet&&was&&!active())toast(tr('Plus ist nicht mehr aktiv'));
  if(typeof render==='function')render();
  return {was,now:active()};
 }

 // ---------- Rückmeldungen der Android-Brücke (JSON)
 window.onBillingUpdate=json=>{let m;try{m=typeof json==='string'?JSON.parse(json):json}catch{return}
  if(m.type==='products'){products=m.products||null;billingError='';if(page==='premium')render();return}
  if(m.type==='entitlement'){pending=!!m.pending;busy=false;
   // Ältere Meldungen ohne Kaufliste: aus active/plan ableiten
   const list=Array.isArray(m.purchases)?m.purchases:m.active?[{product:m.plan==='lifetime'?LIFETIME:SUB,token:'',account:''}]:[];
   const hadLifetime=(P().play||[]).some(x=>x.product===LIFETIME);
   state.premium={...P(),play:list.filter(x=>x&&(x.product===SUB||x.product===LIFETIME)).map(x=>({product:x.product,token:String(x.token||''),account:String(x.account||'')}))};
   const r=evaluate({quiet:!!m.restore});
   if(pending)toast(tr('Zahlung ausstehend. Plus wird nach Bestätigung freigeschaltet.'));
   // Frisch gekauftes Lifetime ohne Konto: Sichern anbieten
   if(!m.restore&&!hadLifetime&&P().play.some(x=>x.product===LIFETIME)&&!uid()&&r.now)offerAccount();
   sync();return}
  if(m.type==='cancelled'){busy=false;if(page==='premium')render();return}
  if(m.type==='error'){busy=false;billingError=m.message?nativeMessage(m.message):tr('Der Kauf konnte nicht abgeschlossen werden.');toast(billingError);if(page==='premium')render()}};

 // ---------- Abgleich mit Supabase (nur angemeldet)
 // Läuft schon ein Abgleich (z. B. vom Start), folgt danach genau ein weiterer mit dem neuen Stand (z. B. nach der Anmeldung)
 function sync(){if(syncing){again=true;return syncing}syncing=doSync().catch(()=>{}).finally(()=>{syncing=null;if(again){again=false;sync()}});return syncing}
 async function doSync(){
  const me=uid();if(!me||!window.Auth||!Auth.configured())return;
  const token=typeof accessToken==='function'?await accessToken():null;if(!token)return;
  const linked={...(P().linked||{})};
  for(const x of P().play||[]){
   if(!x.token||linked[x.token]===me||rejected.has(x.token))continue;
   try{const res=await Auth.verifyPurchase(token,x.token,x.product);linked[x.token]=me;state.premium={...P(),server:{...res,user:me,checkedAt:Date.now()}}}
   catch(e){if(e.status===409){rejected.add(x.token);toast(x.product===SUB?tr('Dieses Abo gehört zu einem anderen Konto.'):tr('Dieser Kauf ist bereits mit einem anderen Konto verknüpft.'))}}
  }
  state.premium={...P(),linked};
  try{const s=await Auth.entitlement(token);if(uid()===me)state.premium={...P(),server:{active:!!s.active,plan:s.plan||null,expires_at:s.expires_at||null,user:me,checkedAt:Date.now()}}}catch{}
  if(uid()===me)evaluate({quiet:true});
 }

 // ---------- Kaufen
 function buy(id){if(!PLANS[id])return;state.premium.selected=id;save();
  if(isSub(id)&&!uid()){requireAccount(id);return}
  if(canBuy()){busy=true;render();const me=uid();if(me&&bridge().buyFor)bridge().buyFor(id,me);else bridge().buy(id);return}
  if(testMode()){const hadAccount=!!uid();state.premium={...P(),test:id};evaluate();if(id==='lifetime'&&!hadAccount)offerAccount();return}
  toast(tr('Kaufen ist nur in der Android-App aus Google Play möglich'))}
 function requireAccount(id){pendingPlan=id;
  sheet(tr('Für das Abo brauchst du ein Konto'),`<p>${tr('Dein Abo wird mit deinem Konto verknüpft. So bleibt Plus erhalten, wenn du dein Handy wechselst oder dich auf einem weiteren Gerät anmeldest.')}</p><button class="google-btn" data-action="google">${typeof googleLogo==='function'?googleLogo():''}<span>${tr('Mit Google fortfahren')}</span></button><button class="primary" data-action="auth" data-id="register">${tr('Konto mit E-Mail erstellen')}</button><button class="text-button" style="width:100%" data-action="auth" data-id="login">${tr('Ich habe schon ein Konto')}</button><p class="hint">${tr('Ohne Konto kannst du Plus als Lifetime kaufen.')}</p>`)}
 function offerAccount(){pendingPlan=null;
  sheet(tr('Kauf mit Konto sichern?'),`<p>${tr('Dein Lifetime-Kauf ist aktiv. Mit einem Konto hinterlegen wir ihn zusätzlich bei dir, so kannst du ihn auch auf einem neuen Handy nutzen.')}</p><button class="google-btn" data-action="google">${typeof googleLogo==='function'?googleLogo():''}<span>${tr('Mit Google fortfahren')}</span></button><button class="primary" data-action="auth" data-id="register">${tr('Konto mit E-Mail erstellen')}</button><button class="text-button" style="width:100%" data-action="close-sheet">${tr('Später')}</button>`)}
 function restore(){if(bridge()){bridge().refresh(true);toast(tr('Käufe werden geprüft …'));sync();return}if(uid()){sync().then(()=>toast(active()?tr('Plus ist aktiv'):tr('Für dieses Konto ist kein Kauf hinterlegt')));return}toast(tr('Käufe lassen sich nur in der Android-App wiederherstellen'))}
 function manage(){if(bridge()&&bridge().manage){bridge().manage();return}window.open('https://play.google.com/store/account/subscriptions','_blank')}
 function endTest(){if(P().test){state.premium={...P(),test:null};evaluate()}}

 // ---------- Anmeldung, Abmeldung, Start
 // Nach der Anmeldung: Käufe verknüpfen; wer über den Abo-Hinweis kam, landet wieder auf der Plus-Seite
 function onSignIn(){const back=pendingPlan;pendingPlan=null;evaluate({quiet:true});sync();return back}
 function onSignOut(){pendingPlan=null;state.premium={...P(),server:null};evaluate()}
 // Beim Start: letzten Stand aus Google Play abfragen (ohne Meldungen); die Brücke meldet ihren Stand evtl. schon vor dem Laden der Seite
 function init(){evaluate({quiet:true});if(bridge())try{bridge().refresh(false)}catch{}sync()}

 const planName=id=>tr({yearly:'Jahresabo',monthly:'Monatsabo',subscription:'Abo',lifetime:'Lifetime'}[id]||'Plus');
 function status(){const p=P();return p.active?(p.source==='test'?tr('Testmodus: {plan}',{plan:planName(p.plan)}):tr('{plan} aktiv',{plan:planName(p.plan)})):tr('Alle Übungen freischalten')}
 // Ist der aktive Kauf mit dem angemeldeten Konto verknüpft?
 function linkedToAccount(){const p=P(),me=uid();if(!me||!p.active)return false;if(p.source==='server')return true;return (p.play||[]).some(x=>x.token&&(p.linked||{})[x.token]===me)}

 return {FREE,PLANS,active,exerciseLocked,workoutLocked,lockedIn,canBuy,testMode,plan,buy,restore,manage,endTest,init,status,planName,isSub,
  onSignIn,onSignOut,sync,evaluate,linkedToAccount,
  get busy(){return busy},get pending(){return pending},get error(){return billingError}};
})();
