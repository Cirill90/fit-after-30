// Zugangsdaten für das Benutzerkonto (Supabase Auth). Beide Werte stehen im Supabase-Dashboard
// unter Project Settings → API. Bleiben sie leer, läuft die App ohne Konto rein lokal.
window.APP_CONFIG={
 supabaseUrl:'https://lhaiwldmhzkkhowherym.supabase.co',
 // Publishable Key: darf öffentlich sein, der Zugriff ist über Row Level Security geschützt
 supabaseAnonKey:'sb_publishable__gCLrAvwqAltiKFCMZmvqg_M69TDURN',
 // Rücksprung in die Android-App nach Google-Anmeldung und E-Mail-Bestätigung.
 // Muss in Supabase unter Authentication → URL Configuration → Redirect URLs eingetragen sein.
 androidRedirect:'ch.fitafter30.app://auth',
 // Nur für Prototyp und Tests: Ohne Google Play wird ein Kauf ohne Zahlung simuliert.
 // Für die Store-Version auf false setzen.
 billingTestMode:false
};
