'use strict';
// Benutzerkonto über die REST-Schnittstelle von Supabase Auth: E-Mail/Passwort und Google.
// Ohne Konfiguration in config.js bleibt die App rein lokal nutzbar.
(()=>{
const cfg=window.APP_CONFIG||{};
const base=()=>String(cfg.supabaseUrl||'').replace(/\/$/,'')+'/auth/v1';
const configured=()=>!!(cfg.supabaseUrl&&cfg.supabaseAnonKey);
const native=()=>!!window.AndroidBridge;
// Google blockiert Anmeldungen in eingebetteten WebViews, deshalb öffnet Android den externen Browser
const redirect=()=>native()?cfg.androidRedirect:location.origin+location.pathname;
function message(j,status){const m=String(j.error_description||j.msg||j.message||j.error||'').toLowerCase();
 if(m.includes('invalid login'))return tr('E-Mail oder Passwort ist falsch.');
 if(m.includes('already registered')||m.includes('already been registered')||m.includes('already exists'))return tr('Für diese E-Mail gibt es bereits ein Konto. Melde dich an.');
 if(m.includes('not confirmed'))return tr('Bitte bestätige zuerst deine E-Mail-Adresse.');
 if(m.includes('password'))return tr('Das Passwort erfüllt die Anforderungen nicht (mindestens 8 Zeichen).');
 if(m.includes('email')&&m.includes('invalid'))return tr('Bitte gib eine gültige E-Mail-Adresse ein.');
 if(status===429)return tr('Zu viele Versuche. Bitte warte einen Moment.');
 return tr('Das hat nicht geklappt. Bitte versuche es erneut.')}
async function call(path,{method='POST',token,body}={}){
 if(!configured())throw new Error(tr('Die Kontoverbindung ist noch nicht eingerichtet.'));
 let r;try{r=await fetch(base()+path,{method,headers:{apikey:cfg.supabaseAnonKey,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined})}catch{throw new Error(tr('Keine Internetverbindung. Bitte versuche es erneut.'))}
 let j={};try{j=await r.json()}catch{}
 if(!r.ok)throw new Error(message(j,r.status));return j}
// Datenbank und Edge Functions; Fehler tragen den HTTP-Status (z. B. 409: Kauf gehört zu einem anderen Konto)
async function api(path,{method='POST',token,body}={}){
 if(!configured())throw new Error(tr('Die Kontoverbindung ist noch nicht eingerichtet.'));
 let r;try{r=await fetch(String(cfg.supabaseUrl).replace(/\/$/,'')+path,{method,headers:{apikey:cfg.supabaseAnonKey,'Content-Type':'application/json',Authorization:'Bearer '+token},body:body?JSON.stringify(body):undefined})}catch{const e=new Error(tr('Keine Internetverbindung. Bitte versuche es erneut.'));e.status=0;throw e}
 let j={};try{j=await r.json()}catch{}
 // Die Edge Functions melden Fehler auf Deutsch; tr() übersetzt sie für die Anzeige
 if(!r.ok){const e=new Error(j.error?tr(j.error):j.message||tr('Das hat nicht geklappt. Bitte versuche es erneut.'));e.status=r.status;throw e}return j}
const user=u=>u?{id:u.id,email:u.email,provider:(u.app_metadata||{}).provider||'email',meta:u.user_metadata||{}}:null;
const session=s=>({access_token:s.access_token,refresh_token:s.refresh_token,expires_at:Number(s.expires_at)||Math.floor(Date.now()/1000)+(Number(s.expires_in)||3600),user:user(s.user)});
window.Auth={configured,
 async signUp(email,password,name){const j=await call('/signup?redirect_to='+encodeURIComponent(redirect()),{body:{email,password,data:{name,lang:window.I18N?I18N.lang:'de'}}});return j.access_token?{session:session(j)}:{confirm:true}},
 async signIn(email,password){return session(await call('/token?grant_type=password',{body:{email,password}}))},
 async recover(email){await call('/recover?redirect_to='+encodeURIComponent(redirect()),{body:{email}})},
 async refresh(s){const n=session(await call('/token?grant_type=refresh_token',{body:{refresh_token:s.refresh_token}}));n.user=n.user||s.user;return n},
 async user(token){return user(await call('/user',{method:'GET',token}))},
 async updatePassword(token,password){await call('/user',{method:'PUT',token,body:{password}})},
 async updateMeta(token,data){await call('/user',{method:'PUT',token,body:{data}})},
 async signOut(token){try{await call('/logout',{token})}catch{}},
 // Plus-Status des Kontos (Tabelle entitlements, nur eigene Zeile lesbar)
 async entitlement(token){const j=await api('/rest/v1/entitlements?select=active,plan,expires_at',{method:'GET',token});return Array.isArray(j)&&j[0]?j[0]:{active:false,plan:null,expires_at:null}},
 // Google-Play-Kauf serverseitig prüfen und mit dem Konto verknüpfen
 async verifyPurchase(token,purchaseToken,productId){return api('/functions/v1/verify-play-purchase',{token,body:{purchaseToken,productId}})},
 async deleteAccount(token){return api('/functions/v1/delete-account',{token,body:{}})},
 openGoogle(){if(!configured())return false;const url=base()+'/authorize?provider=google&redirect_to='+encodeURIComponent(redirect());if(native())window.AndroidBridge.openExternal(url);else location.href=url;return true},
 // Nach Google-Login oder E-Mail-Bestätigung stehen die Tokens im URL-Fragment
 parseCallback(url){const i=url.indexOf('#');if(i<0)return null;const q=new URLSearchParams(url.slice(i+1));if(q.get('error_description')||q.get('error'))return {error:q.get('error_description')||q.get('error')};if(!q.get('access_token'))return null;return {type:q.get('type'),session:session({access_token:q.get('access_token'),refresh_token:q.get('refresh_token'),expires_in:q.get('expires_in'),expires_at:q.get('expires_at')})}}
};
})();
