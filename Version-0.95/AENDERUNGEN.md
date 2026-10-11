# Änderungsnotiz Version 0.95

Basis: Version 0.94 (`Version-0.94/Fit-After-30-Quellcode.zip`). Arbeitsordner: `fit-after-30/`.
Datum: 29.09.2026. Ziel: Supabase-Zugriff der Android-App und Kaufprüfung technisch vorbereiten.

## Entscheidungen

- Lokale Webdateien werden über AndroidX `WebViewAssetLoader` unter `https://appassets.androidplatform.net/assets/` geladen. Allgemeiner Dateizugriff bleibt deaktiviert.
- `billingTestMode` steht auf `false`. Die Vorschau führt keine simulierten Käufe mehr durch.
- Ein Google-Play-Abo schaltet Plus nur mit einer aktiven serverseitigen Berechtigung frei. Ein Lifetime-Kauf bleibt auf dem kaufenden Gerät auch ohne Konto nutzbar.
- Es wurden keine Zugangsdaten erfunden oder Secrets ausgelesen. Die fehlenden Google-Play-Credentials bleiben ein offener Einrichtungsschritt.

## Änderungen

1. `android/app/src/main/java/ch/fitafter30/prototype/MainActivity.java`: Asset-Loader und HTTPS-Origin statt `file:///android_asset/`.
2. `android/app/build.gradle.kts`: AndroidX WebKit 1.16.0, `versionCode` 72, `versionName` 0.95.
3. `web/config.js`, `web/premium.js`: Testmodus aus; Abos werden erst durch `entitlements` aktiv. `web/app.js` zeigt 0.95 an.
4. `supabase/functions/delete-account/index.ts` und `verify-play-purchase/index.ts`: Antworten auf `OPTIONS` und CORS-Header für Funktionsantworten. Beide Dateien wurden im Supabase-Projekt „Fit After 30“ als neue Funktionsversion veröffentlicht. `play-notifications` blieb unverändert.
5. `tests/regression.cjs`: bestehende Kauf-Tests an die neuen Regeln angepasst.
6. `README.md`, `supabase/LIESMICH.md`, `Pruefbericht.md`: aktuellen Stand und offene Einrichtung dokumentiert.
7. Google-Cloud-Projekt `fit-after-30`: Die Google Play Android Developer API (`androidpublisher.googleapis.com`) wurde am 29.09.2026 aktiviert. Im Projekt sind derzeit keine Dienstkonten vorhanden.
8. Persönliches Google-Play-Entwicklerkonto `Fit After 30` erstellt (Konto-ID `4820011150628532073`). Ausweis und Adressnachweis wurden hochgeladen; Google prüft sie laut Play Console noch. Die Geräteprüfung über die mobile Play Console App ist abgeschlossen. App-Erstellung ist derzeit gesperrt, bis die Identitätsprüfung abgeschlossen und anschließend die Kontakttelefonnummer bestätigt ist.
9. Das Cloud-Dienstkonto für die Play-Kaufprüfung wurde auf Wunsch des Inhabers noch nicht erstellt. Es wurden weder Rollen noch Schlüssel vergeben.

## Prüfung

- Android APK und AAB gebaut; Gradle-Build erfolgreich.
- APK-Signatur mit `apksigner` gültig; Paket `ch.fitafter30.prototype`, `versionCode` 72, `versionName` 0.95; `billingTestMode:false` im APK.
- 45/45 vorhandene Regressionstests bestanden.
- Live-Preflight aus `https://appassets.androidplatform.net` für beide Edge Functions: HTTP 204 und `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Headers: authorization, apikey, content-type`.
- Ohne gültige Anmeldung antworten die Funktionen weiterhin mit HTTP 401.

## Offen / nicht getestet

- In Supabase fehlen `GOOGLE_PLAY_SERVICE_ACCOUNT` und `RTDN_SECRET`. `PLAY_PACKAGE_NAME` nutzt derzeit den Code-Fallback `ch.fitafter30.prototype`; vor Play-Upload mit der endgültigen App-ID abgleichen.
- Die Google Play Developer API ist aktiviert. Dienstkonto mit Play-Console-Rechten, Produkte, Test-Track und Pub/Sub-Benachrichtigungen müssen noch eingerichtet werden. Ein echter Testkauf und seine Verlängerung/Rückerstattung sind nicht geprüft.
- Kein Android-Gerät bzw. Emulator war verbunden. Google-/E-Mail-Anmeldung, Deep-Link-Rückkehr, Konto-Löschung und der vollständige Kaufablauf brauchen einen Gerätetest.
- Der Supabase Site URL-Wert ist noch `http://localhost:3000`; für den Livebetrieb eine eigene App-Seite eintragen. Für den Play Store fehlt die externe Seite zur Kontolöschung.
- Profil, Verlauf und Gewicht werden noch nicht vollständig mit den Supabase-Tabellen synchronisiert.

## Aufgaben für Claude

- [ ] Nach Bereitstellung des Google-Play-Dienstkontos `GOOGLE_PLAY_SERVICE_ACCOUNT` und `RTDN_SECRET` in Supabase eintragen, Pub/Sub und Play Console verbinden; Abnahme: echter Testkauf wird über `verify-play-purchase` als Berechtigung gespeichert.
- [ ] Auf einem Android-Gerät APK 0.95 installieren und Anmeldung, Rücksprung sowie Konto-Löschung prüfen; Abnahme: kein Netzwerk-/CORS-Fehler im Ablauf.
- [ ] Vor Store-Upload finale App-ID, Preise und Produkt-IDs abgleichen; Abnahme: Play Console und App verwenden identische Kennungen.
