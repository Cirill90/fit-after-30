# Supabase für Fit After 30

## Aktueller Stand (29.09.2026, Version 0.95)

- Das Projekt, die drei Migrationen, fünf Tabellen, RLS, `avatars` sowie E-Mail- und Google-Anmeldung sind im Dashboard vorhanden. Die Android-Redirect-URL ist eingetragen.
- Die CORS-Fixes für `delete-account` und `verify-play-purchase` wurden im Dashboard veröffentlicht. Beide Funktionen beantworten einen `OPTIONS`-Preflight aus `https://appassets.androidplatform.net` mit HTTP 204.
- Unter Edge Functions → Secrets gibt es weiterhin **keine benutzerdefinierten Secrets**. `GOOGLE_PLAY_SERVICE_ACCOUNT` und `RTDN_SECRET` müssen erst mit dem Google-Play-Dienstkonto und der Pub/Sub-Konfiguration eingerichtet werden. `PLAY_PACKAGE_NAME` fällt derzeit auf `ch.fitafter30.prototype` zurück; vor dem Play-Upload die endgültige App-ID prüfen.
- Ein echter Kauf, RTDN, Konto-Löschung nach Login und die Anmeldung auf einem Android-Gerät sind noch nicht durchgespielt. Der Site URL-Wert in Supabase steht noch auf `http://localhost:3000` und sollte vor der Veröffentlichung auf eine eigene App-Seite zeigen.

Die folgenden Abschnitte enthalten auch die ursprüngliche Einrichtung und frühere Testnotizen.

Eingerichtet am 28.09.2026 durch Claude.

- **Projekt:** „Fit After 30“
- **Projekt-Ref:** `lhaiwldmhzkkhowherym`
- **Region:** eu-central-2 (Zürich)
- **Organisation:** „Fraghelfi.ch“, Free-Plan
- **URL:** `https://lhaiwldmhzkkhowherym.supabase.co`
- **Publishable Key:** `sb_publishable__gCLrAvwqAltiKFCMZmvqg_M69TDURN`. Er darf in der App stehen; der Zugriff ist über Row Level Security geschützt.

Das Projekt „Fraghelfi Live“ in derselben Organisation gehört nicht zu dieser App. Der Inhaber hat es am 28.09.2026 eingestellt und löscht es selbst im Dashboard.

## Was eingerichtet ist

### Datenbank (`migrations/`)

Alle Tabellen haben Row Level Security: Jede Person sieht und ändert nur ihre eigenen Daten.

| Tabelle | Inhalt | App-Zugriff |
|---|---|---|
| `profiles` | Name, Geschlecht, Geburtsjahr, Grösse, Zielgewicht, Ziel, Niveau, Minuten, Wochenziel, Profilbild-Pfad. Wird beim Registrieren automatisch angelegt. | lesen, anlegen, ändern |
| `workout_history` | absolvierte Trainings (entspricht `state.history`). `client_id` verhindert Doppelte; `details` ist vorbereitet für Gewichte und Wiederholungen je Übung. | lesen, anlegen, ändern, löschen |
| `weight_entries` | Körpergewicht, ein Eintrag pro Tag | lesen, anlegen, ändern, löschen |
| `play_purchases` | Google-Play-Käufe mit Status, Ablaufdatum und Testkauf-Kennzeichen | nur lesen (schreiben nur die Edge Functions) |
| `entitlements` | Plus-Status pro Konto: aktiv, Plan, Ablauf. Berechnet von `refresh_entitlement`; Lifetime hat Vorrang vor einem Abo. | nur lesen |

Die Funktion `refresh_entitlement(user)` darf nur der Server (`service_role`) aufrufen.

Getestet am 28.09.2026:
- Das Profil wird automatisch angelegt.
- Lifetime hat Vorrang vor einem Abo.
- Ein abgelaufenes Abo schaltet nichts frei.
- Man sieht keine fremden Daten.
- Plus kann man sich nicht selbst freischalten: Direktes Ändern, eigene Käufe eintragen und das Aufrufen der Rechenfunktion sind alle gesperrt.
- Beim Löschen des Kontos verschwinden alle zugehörigen Daten.

Supabase meldet keine Sicherheitswarnungen.

### Speicher

- Bucket `avatars`: privat, höchstens 2 MB, nur JPEG, PNG oder WebP.
- Jede Person hat einen eigenen Ordner `<user-id>/` und kommt nur an diesen heran.

### Edge Functions (`functions/`)

| Funktion | JWT-Prüfung | Zweck |
|---|---|---|
| `verify-play-purchase` | ja | Die App schickt `{purchaseToken, productId}`. Der Server fragt Google Play, speichert den Kauf und liefert `{active, plan, expires_at}`. Ein Kauf gehört genau einem Konto (sonst 409). |
| `play-notifications` | nein, dafür `?token=RTDN_SECRET` | Echtzeit-Meldungen von Google (Verlängerung, Kündigung, Zahlungsproblem, Erstattung) |
| `delete-account` | ja | Löscht das Konto samt Daten und Profilbildern. Google Play verlangt diese Möglichkeit. |

Der gemeinsame Code liegt in `functions/_shared/play.ts`.

Ohne Anmeldung bzw. ohne Secret antworten die Funktionen mit 401 bzw. 403; das ist geprüft. Ein Test mit einem angemeldeten Konto und einem echten Kauf steht noch aus. Dafür braucht es die Einrichtung unten und die App-Anbindung.

## Was noch fehlt: Schritte für den Inhaber

### 1. Anmeldung (Supabase-Dashboard → Authentication)

1. **URL Configuration → Redirect URLs:** `ch.fitafter30.prototype://auth` eintragen. Nach einer Änderung der App-ID die neue ID eintragen.
2. **Sign In / Providers → Google aktivieren:**
   - In der Google Cloud Console den OAuth-Zustimmungsbildschirm einrichten.
   - Eine OAuth-Client-ID vom Typ „Webanwendung“ anlegen.
   - Als autorisierte Weiterleitungs-URI `https://lhaiwldmhzkkhowherym.supabase.co/auth/v1/callback` eintragen.
   - Client-ID und Secret in Supabase eintragen.
3. **E-Mails:**
   - Für den Livebetrieb einen eigenen SMTP-Dienst eintragen. Der eingebaute Versand von Supabase ist nur für Tests gedacht und auf wenige E-Mails pro Stunde begrenzt.
   - Die E-Mail-Vorlagen auf Deutsch anpassen.

### 2. Kaufprüfung (Google Cloud und Play Console)

1. In der Google Cloud Console die „Google Play Android Developer API“ aktivieren.
2. Ein Dienstkonto anlegen und einen JSON-Schlüssel erzeugen.
3. **Play Console → Nutzer und Berechtigungen:** Die E-Mail-Adresse des Dienstkontos einladen und diese Rechte vergeben:
   - „Finanzdaten ansehen“
   - „Bestellungen und Abos verwalten“
4. **Supabase → Edge Functions → Secrets:**
   - `GOOGLE_PLAY_SERVICE_ACCOUNT`: der komplette Inhalt der JSON-Datei
   - `PLAY_PACKAGE_NAME`: die endgültige App-ID
   - `RTDN_SECRET`: eine lange Zufallszeichenfolge, z. B. aus `openssl rand -hex 32`
5. **Echtzeit-Benachrichtigungen:**
   - In Google Cloud ein Pub/Sub-Topic anlegen.
   - `google-play-developer-notifications@system.gserviceaccount.com` für das Topic die Rolle „Pub/Sub-Publisher“ geben.
   - Ein Push-Abo auf `https://lhaiwldmhzkkhowherym.supabase.co/functions/v1/play-notifications?token=<RTDN_SECRET>` anlegen.
   - In der Play Console unter „Monetarisierung einrichten“ das Topic eintragen und „Testbenachrichtigung senden“ auslösen.

### 3. Tarif

Im Free-Plan pausiert Supabase ein Projekt nach längerer Inaktivität, danach funktionieren Anmeldung und Kaufprüfung nicht mehr. Für den Livebetrieb auf den Pro-Plan wechseln oder die aktuellen Bedingungen prüfen.

## App-Anbindung (umgesetzt in 0.94)

- Erledigt in 0.94: Konfiguration, Kaufprüfung, Verknüpfung von Lifetime nach der Anmeldung, Abo nur mit Konto, Konto löschen. Siehe `Version-0.94/AENDERUNGEN.md`.
- Noch offen:
  - Profil, Verlauf und Gewicht mit den Tabellen abgleichen. Das Profil liegt weiterhin in `user_metadata`.
  - Eine Webseite zum Löschen des Kontos für den Play Store.

Ursprünglicher Plan:
- `web/config.js`: `supabaseUrl` und `supabaseAnonKey` eintragen. Der Publishable Key funktioniert im Feld `supabaseAnonKey`.
- `BillingBridge.java`:
  - beim Kauf `setObfuscatedAccountId(SHA-256 der Konto-ID)` setzen
  - `purchaseToken` und `productId` an JS melden
- `premium.js`: Bei angemeldeten Personen `verify-play-purchase` aufrufen und den Serverstatus als massgebend nehmen.
- Profil, Verlauf und Gewicht mit den Tabellen abgleichen. Heute liegt das Profil in `user_metadata`.
- Einstellungen: Knopf „Konto löschen“ mit Aufruf von `delete-account` und dem Hinweis, dass ein Abo separat in Google Play gekündigt werden muss. Für den Play Store zusätzlich eine Webseite zum Löschen anbieten.
