// Sammelt alle deutschen Textschlüssel der App (für Übersetzungen und den Regressionstest).
// Aufruf: node tests/i18n-keys.cjs [--missing]   → listet alle Schlüssel bzw. nur die fehlenden je Sprache
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const web=path.join(__dirname,'..','web');
// Werte, die gespeichert oder als Kennung benutzt und erst bei der Anzeige mit tr() übersetzt werden
const VALUES=['Alle','Ganzkörper','Core','Oberkörper','Beine','Mobilität','Aufwärmen','Kurzhanteln','Mann','Frau','Divers','Keine Angabe',
 'Stärker werden','Aktiv bleiben','Beweglicher werden','Gewicht reduzieren','Anfänger','Fortgeschritten','Profi','Leicht','Individuell',
 'Jede Dauer','Bis 5 Minuten','Bis 10 Minuten','Bis 15 Minuten','Körpermitte','Arme & Schultern','Beine & Gesäss','Training','Entdecken','Fortschritt','Profil',
 'Jahresabo','Monatsabo','Abo','Lifetime','Untergewicht','Normalgewicht','Übergewicht','Adipositas Grad I','Adipositas ab Grad II',
 // Meldungen der Supabase Edge Functions
 'Nicht angemeldet','Das Konto konnte nicht gelöscht werden','Ungültige Anfrage','Ungültiger Kauf','Die Kaufprüfung ist noch nicht eingerichtet',
 'Dieser Kauf ist bereits mit einem anderen Konto verknüpft','Google Play kennt diesen Kauf nicht','Google Play ist gerade nicht erreichbar',
 'Dieser Kauf gehört zu einem anderen Konto','Speichern fehlgeschlagen',
 // Meldungen der Android-Brücken (AdsBridge.java, BillingBridge.java)
 'Gerade ist kein Video verfügbar. Bitte versuche es gleich noch einmal.','Das Video konnte nicht abgespielt werden.',
 'Dieses Angebot ist in Google Play noch nicht eingerichtet.','Google Play Billing ist auf diesem Gerät nicht verfügbar.',
 'Keine Verbindung zu Google Play. Bitte versuche es erneut.','Dieses Angebot ist gerade nicht verfügbar.','Das Angebot ist in Google Play noch nicht eingerichtet.'];
function keys(){const out=new Set(VALUES);
 const files=fs.readdirSync(web).filter(f=>f.endsWith('.js')&&!f.startsWith('lang-')&&f!=='i18n.js');
 const lit="'((?:[^'\\\\]|\\\\.)*)'";
 for(const f of files){const s=fs.readFileSync(path.join(web,f),'utf8');
  for(const m of s.matchAll(new RegExp('\\b(?:tr|trKey)\\('+lit,'g')))out.add(m[1]);
  for(const m of s.matchAll(new RegExp('\\bplural\\([^,]+,'+lit+','+lit,'g'))){out.add(m[1]);out.add(m[2])}}
 // Inhalte (Übungen, Trainings, Sammlungen, Muskeln, Preispläne) aus der geladenen App
 const c={console,window:{},document:{addEventListener(){},querySelector(){return null},body:{classList:{toggle(){},add(){},remove(){}}},documentElement:{style:{setProperty(){}}}},localStorage:{getItem(){return null},setItem(){}},location:{hash:'',href:'',origin:'',pathname:'',search:''},history:{replaceState(){}},setTimeout(){},clearTimeout(){},setInterval(){},requestAnimationFrame(){},matchMedia(){return {matches:false}},performance:{now:()=>0},URLSearchParams};
 c.window=c;vm.createContext(c);
 for(const f of [...fs.readFileSync(path.join(web,'index.html'),'utf8').matchAll(/<script src="([\w.-]+)"/g)].map(m=>m[1]))try{vm.runInContext(fs.readFileSync(path.join(web,f),'utf8'),c)}catch(e){}
 const data=vm.runInContext(`({ex:exercises.map(e=>[e.name,e.tip,e.group,e.equipment]),w:[...workouts,...EXTRA_WORKOUTS,...Object.values(COLLECTIONS)].map(w=>[w.title,w.subtitle,w.category,w.level]),m:Object.values(MuscleMap.labels),p:Object.values(Premium.PLANS).flatMap(p=>[p.label,p.unit,p.note,p.badge])})`,c);
 for(const list of [...data.ex,...data.w,[...data.m],[...data.p]])for(const v of list)if(typeof v==='string'&&v)out.add(v);
 return {keys:[...out].sort(),I18N:c.I18N};}
module.exports=keys;
if(require.main===module){const {keys:k,I18N}=keys();
 if(process.argv.includes('--missing')){for(const code of ['en','fr','es']){const miss=k.filter(x=>!I18N.has(code,x));console.log(code,miss.length);if(process.argv.includes('-v'))miss.forEach(x=>console.log('  '+x))}
  const extra={};for(const code of ['en','fr','es'])extra[code]=Object.keys(I18N.dict[code]||{}).filter(x=>!k.includes(x));console.log('unused',JSON.stringify(extra))}
 else console.log(JSON.stringify(k,null,0))}
