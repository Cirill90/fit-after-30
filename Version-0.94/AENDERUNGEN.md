# Änderungsnotiz Version 0.94

Basis: Version 0.93 (`Version-0.93/Fit-After-30-Quellcode.zip`). Arbeitsordner: `fit-after-30/`.
Ziel: Die App ist an Supabase angebunden. Ein Abo gibt es nur mit Konto; Lifetime geht auch ohne Konto und wird nach der Anmeldung mit dem Konto verknüpft. Die Version ist für einen Testlauf auf dem Handy mit Google-Anmeldung gebaut.

## Entscheidungen (Inhaber, 28.09.2026)

- **Abo (monatlich/jährlich):** nur mit Konto.
- **Lifetime:** ohne Konto möglich. Nach dem Kauf wird angeboten, ein Konto zu erstellen; bei der Anmeldung wird der Kauf mit dem Konto verknüpft.
- **Testmodus:** `billingTestMode` bleibt für den Testlauf `true`.
- **Supabase-Projekt „Fraghelfi Live“:** Der Inhaber hat es eingestellt und darf gelöscht werden. Claude kann Projekte nicht löschen (kein Werkzeug dafür). Der Inhaber löscht es selbst im Dashboard.

## Vorarbeit in Supabase (vor 0.94, Stand in `fit-after-30/supabase/`)

- Neues Projekt „Fit After 30“ (`lhaiwldmhzkkhowherym`, eu-central-2 Zürich, Free-Plan).
- **Tabellen**, alle mit Row Level Security: `profiles`, `workout_history`, `weight_entries`, `play_purchases`, `entitlements`. Dazu die Funktion `refresh_entitlement`, die nur der Server aufrufen darf, und der Speicher-Bucket `avatars`.
- **Edge Functions:** `verify-play-purchase`, `play-notifications` (RTDN) und `delete-account`. Der gemeinsame Code liegt in `functions/_shared/play.ts`.
- **SQL-Dateien** in `fit-after-30/supabase/migrations/`, Übersicht und offene Dashboard-Schritte in `fit-after-30/supabase/LIESMICH.md`.

## Schritte

1. **`web/config.js`:** `supabaseUrl` und der Publishable Key `sb_publishable_…` sind eingetragen; der Key darf öffentlich sein. `billingTestMode:true`.
2. **`web/auth.js`:** Neuer Helfer `api()` für Datenbank und Edge Functions; Fehler tragen den HTTP-Status. Neu sind:
   - `Auth.entitlement(token)`: liest die Tabelle `entitlements`.
   - `Auth.verifyPurchase(token, purchaseToken, productId)`: ruft `verify-play-purchase` auf.
   - `Auth.deleteAccount(token)`: ruft `delete-account` auf.
3. **`BillingBridge.java`:**
   - Die Meldung `entitlement` enthält jetzt `purchases: [{product, token, account}]`, wobei `account` die `obfuscatedAccountId` ist.
   - Neu: `buyFor(plan, userId)` setzt `setObfuscatedAccountId(SHA-256 hex der Supabase-User-ID)`.
   - Neu: `accountId(userId)` liefert denselben Hash für die Weboberfläche. Der Server berechnet ihn identisch (`accountHash` in `_shared/play.ts`).
4. **`web/premium.js` neu aufgebaut.**
   - `evaluate()` bestimmt den Plus-Status aus drei Quellen:
     - Play-Käufe (`state.premium.play`)
     - Status vom Server (`state.premium.server`, gilt nur für das eigene Konto und bis zum Ablaufdatum)
     - Testkauf (`state.premium.test`)
   - Regeln:
     - Lifetime schaltet immer frei und hat Vorrang.
     - Ein Abo schaltet nur angemeldet frei, und nur wenn die Konto-Kennung leer ist oder zum Konto passt.
   - `sync()` prüft angemeldet jeden Play-Kauf einmal über den Server, merkt sich die Verknüpfung in `state.premium.linked` und liest danach den Plus-Status des Kontos. Bei einer 409-Antwort wird der Kauf nicht gezählt und eine Meldung angezeigt.
   - `buy()` zeigt beim Abo ohne Konto das Fenster `requireAccount` mit Google, Registrierung und Anmeldung. Nach einem Lifetime-Kauf ohne Konto erscheint `offerAccount`.
   - `onSignIn()` und `onSignOut()` sind neu; nach der Anmeldung über den Abo-Hinweis kehrt die App zur Plus-Seite zurück.
   - Behobener Fehler: Lief schon ein Abgleich, wurde ein neuer (z. B. direkt nach der Anmeldung) verworfen. Jetzt folgt ein zweiter Durchlauf.
5. **`web/app.js`:**
   - `state.premium` hat die neuen Felder `play`, `test`, `server` und `linked`.
   - Überführung alter Stände:
     - ein alter Testkauf wird zu `test`
     - ein alter Play-Stand wird zu einem Eintrag in `play` ohne Token
   - Die Aktion `auth` schliesst ein offenes Fenster.
   - `signedIn()` ruft `Premium.onSignIn()` auf, `logout()` ruft `Premium.onSignOut()` auf.
   - Neu `deleteAccount()` und in den Einstellungen „Konto löschen“, nur für angemeldete Personen, mit Bestätigungsfenster und Hinweis zur Abo-Kündigung.
   - Der Text unter „Über diesen Prototyp“ ist angepasst; Version 0.94.
6. **`web/discovery.js`, Plus-Seite:**
   - Abo ohne Konto: Knopf „Anmelden und Abo starten“ mit Hinweis.
   - Lifetime ohne Konto: Hinweis, dass die Verknüpfung später möglich ist.
   - Aktiv: `accountLine()` zeigt „Mit deinem Konto … verknüpft“ oder „Konto erstellen und Kauf sichern“.
   - „Abo verwalten“ erscheint nur beim Abo.
7. **`web/style.css`:** neu `.account-hint` und `.primary.danger`.
8. **`tests/regression.cjs`:**
   - Die alten Tests schalten jetzt über Lifetime frei, weil ein Abo ein Konto braucht.
   - Sechs neue Tests, zwei davon asynchron über `atest()`. Die Schlusszeile wartet auf die asynchronen Tests.
   - Ergebnis: **45 von 45 bestanden**.
9. **`android/app/build.gradle.kts`:** `versionCode` 71, `versionName` „0.94“.
10. **Build:**
    - `build-android.sh` und `build-preview.py` ausgeführt.
    - APK mit gleichem Schlüssel wie bisher (SHA-256 4f6ad98f…); `config.js` im APK enthält die Supabase-URL.
11. **Browser-Vorschau (375 px) geprüft:** Abo-Hinweis, Anmeldefenster und das Fenster „Kauf mit Konto sichern?“ erscheinen wie vorgesehen; keine Konsolenfehler.
12. **Dokumentation:** `README.md` mit Testlauf-Anleitung, `Pruefbericht.md` und `supabase/LIESMICH.md` sind aktualisiert.

## Offen / nicht getestet

- **Google-Anmeldung ist noch nicht aktiv** (Supabase meldet `google: false`). Der Inhaber muss:
  - in der Google Cloud Console einen OAuth-Client vom Typ „Webanwendung“ anlegen,
  - in Supabase den Google-Provider aktivieren,
  - `ch.fitafter30.prototype://auth` als Redirect-URL eintragen.

  Die Schritte stehen in `Anleitung.md` unter „Testlauf“.
- Kein Test auf einem echten Gerät, auch nicht der Rücksprung aus Chrome in die App.
- Simulierte Käufe im Testmodus werden nicht mit dem Server verknüpft, weil sie keinen echten Token haben. Echte Käufe brauchen:
  - einen Test-Track in der Play Console,
  - die angelegten Produkte,
  - das Dienstkonto und die Secrets in Supabase.
- Profil, Verlauf und Gewicht werden noch nicht mit den Supabase-Tabellen abgeglichen; das Profil liegt weiterhin in `user_metadata`.
- Für den Play Store fehlt noch eine Webseite zum Löschen des Kontos.
- Aus 0.92 und 0.93 weiter offen:
  - fachliche Prüfung der Kurzhantelübungen
  - Gewichte und Wiederholungen je Übung protokollieren
  - `billingTestMode` vor dem Store-Release abschalten

## Aufgaben für GPT

Keine, bis der Testlauf des Inhabers ausgewertet ist.
