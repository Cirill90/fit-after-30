'use strict';
// Mehrsprachigkeit (ab 0.95, Nachtrag Claude 3). Sprachen: Deutsch, Englisch, Französisch, Spanisch.
// Deutsch ist die Ausgangssprache: Der deutsche Text ist selbst der Schlüssel. tr('Deine Woche') liefert die
// Übersetzung der aktiven Sprache; fehlt sie, erscheint der deutsche Text. Platzhalter: tr('Hallo {name}.',{name:'Mia'}).
// Übersetzungen stehen in lang-en.js, lang-fr.js und lang-es.js. Jeder neue Text braucht einen Eintrag in allen
// Sprachdateien; tests/regression.cjs prüft das. Gespeicherte Werte (Geschlecht, Ziel, Erfahrung, Kategorien) bleiben
// deutsch und werden nur für die Anzeige übersetzt.
window.I18N=(()=>{
 const LANGS={de:{name:'Deutsch',locale:'de-CH',decimal:','},en:{name:'English',locale:'en-GB',decimal:'.'},fr:{name:'Français',locale:'fr-CH',decimal:','},es:{name:'Español',locale:'es-ES',decimal:','}};
 const DAYS={de:['So','Mo','Di','Mi','Do','Fr','Sa'],en:['Su','Mo','Tu','We','Th','Fr','Sa'],fr:['Di','Lu','Ma','Me','Je','Ve','Sa'],es:['Do','Lu','Ma','Mi','Ju','Vi','Sá']};
 const KEY='fitafter30.lang',dict={};
 const device=()=>{try{return (navigator.languages&&navigator.languages.length?[...navigator.languages]:[navigator.language]).filter(Boolean).map(String)}catch{return []}};
 function stored(){try{const v=localStorage.getItem(KEY);return LANGS[v]?v:null}catch{return null}}
 // Ohne eigene Wahl gilt die Sprache des Geräts; nicht unterstützte Sprachen erhalten Englisch.
 // Ohne Browserumgebung (Tests) gilt Deutsch.
 function detect(){const s=stored();if(s)return s;const list=device();if(!list.length)return 'de';for(const l of list){const c=l.slice(0,2).toLowerCase();if(LANGS[c])return c}return 'en'}
 let lang=detect();
 function apply(){try{document.documentElement.lang=lang}catch{}}
 function add(code,map){dict[code]=Object.assign(dict[code]||{},map)}
 function tr(s,vars){s=String(s);let out=lang!=='de'&&dict[lang]&&Object.hasOwn(dict[lang],s)?dict[lang][s]:s;
  if(vars)out=out.replace(/\{(\w+)\}/g,(m,k)=>Object.hasOwn(vars,k)?String(vars[k]):m);return out}
 function set(code){if(!LANGS[code])return false;lang=code;try{localStorage.setItem(KEY,code)}catch{}apply();return true}
 // Datums- und Zahlenformat: Region des Geräts, wenn sie zur gewählten Sprache passt (z. B. fr-CA), sonst Standard
 function locale(){const own=device().find(l=>l.slice(0,2).toLowerCase()===lang&&l.length>2);return own||LANGS[lang].locale}
 const date=d=>{try{return new Date(d).toLocaleDateString(locale())}catch{return new Date(d).toLocaleDateString()}};
 const day=(i,dot)=>DAYS[lang][i]+(dot&&lang==='de'?'.':'');
 const decimal=()=>LANGS[lang].decimal;
 const has=(code,s)=>code==='de'||!!(dict[code]&&Object.hasOwn(dict[code],s));
 apply();
 return {LANGS,add,tr,set,locale,date,day,decimal,has,dict,get lang(){return lang},codes:Object.keys(LANGS)};
})();
window.tr=I18N.tr;
// Markiert einen deutschen Text als übersetzbar, ohne ihn schon zu übersetzen (z. B. gespeicherte Werte, die erst
// bei der Anzeige mit tr() übersetzt werden). Der Regressionstest findet so auch diese Schlüssel.
window.trKey=s=>s;
