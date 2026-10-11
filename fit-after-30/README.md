# Fit After 30 – Version 0.95

## Nachtrag Mehrsprachigkeit (30.09.2026, versionCode 77)

- **Sprachen:** Deutsch, Englisch, Französisch und Spanisch. Die App folgt der Gerätesprache; nicht unterstützte Sprachen erhalten Englisch. Umschalten im Profil unter „Sprache“ oder im Onboarding oben rechts.
- **Aufbau:** `web/i18n.js` mit `tr('deutscher Text')`; Übersetzungen in `web/lang-en.js`, `lang-fr.js`, `lang-es.js`. Der deutsche Text ist der Schlüssel.
- **Neue Texte:** immer mit `tr()` schreiben und in allen drei Sprachdateien ergänzen. `node tests/i18n-keys.cjs --missing -v` listet fehlende Einträge; der Regressionstest schlägt sonst fehl.
- Details: `../Version-0.95/AENDERUNGEN-Nachtrag-Claude-3-Sprachen.md`.

## Nachtrag Google-Beta (30.09.2026, versionCode 76)

- **52 Übungen gesamt:** 18 kostenlos, 34 Plus. Die 14 neuen Plus-Übungen verteilen sich auf vier Oberkörper-, zwei Core- und acht Beine-/Gesässübungen.
- **Higgsfield-Animationen:** Neue 1:1-Generationen mit 1440 × 1440 px Quelldateien, für die App auf 720 × 720 px optimiert. Jede neue Übung hat eine eigene Bewegung und ein passendes Standbild.
- **Neue Übungen:** Floor Press, einarmiges Rudern, Seitheben, Hammer-Curls, Step-up, einbeiniges Kreuzheben, Sumo-Kniebeuge, Seitstütz, Reverse Crunch, Beckenheben mit Marsch, seitliches Beinheben, Donkey Kick, Wandsitz und einbeiniges Wadenheben.
- **Aktualisierte Animation:** Das stehende Kurzhantel-Schulterdrücken erhält einen neuen, hochauflösenden Higgsfield-Clip.
- **Entdecken:** Plus-Sammlungen für Kurzhantel-, Core- und Bauch/Beine/Po-Training ergänzt; neue Muskelkarten, vier überarbeitete Plus-Pläne und ein Core-Plan.
- Details: `../Version-0.95/AENDERUNGEN-Nachtrag-GPT-Plus-Erweiterung.md`.

## Nachtrag 0.95 (30.09.2026, versionCode 73)

- **Tagesserie:** Flamme im Kopfbereich, Serienseite mit Wochenansicht. 10 Diamanten pro Trainingstag, Serienschutz für 20 Diamanten (höchstens 3), der verpasste Tage automatisch überbrückt. Code in `web/engage.js`.
- **Plus-Hinweis:** Fenster für kostenlose Nutzer ab dem 3. Start, höchstens alle 3 Tage. Die Fotos stammen von Pexels (Lizenz: kostenlos, ohne Namensnennung) und liegen ausgeschnitten in `web/assets/promo/`.
- **Plus-Workout per Werbevideo:** AdMob-Video mit Belohnung (`AdsBridge.java`, JS `AndroidAds`). Gilt heute für das Workout, höchstens 3 pro Tag. Standardmässig laufen Googles Test-IDs; eigene IDs über `FA30_ADMOB_APP_ID` und `FA30_ADMOB_REWARDED_ID` beim Build setzen.
- Details: `../Version-0.95/AENDERUNGEN-Nachtrag-Claude.md`.

## Stand 0.95

- Die Android-App lädt lokale Dateien über `https://appassets.androidplatform.net/assets/` (WebViewAssetLoader). Das ermöglicht reguläre browserbasierte Anfragen an Supabase.
- `delete-account` und `verify-play-purchase` beantworten CORS-Preflights. Beide Änderungen wurden am 29.09.2026 im Projekt „Fit After 30“ bereitgestellt und mit `OPTIONS` live geprüft.
- `billingTestMode` ist deaktiviert. Die Browser-Vorschau simuliert keine Käufe mehr; für einen Kauf braucht es eine über Google Play installierte Android-App.
- Abos werden erst nach erfolgreicher serverseitiger Kaufprüfung freigeschaltet. Lifetime-Käufe können auf dem Gerät weiterhin ohne Konto genutzt werden.
- **Echte Käufe sind noch nicht einsatzbereit:** `GOOGLE_PLAY_SERVICE_ACCOUNT` und `RTDN_SECRET` fehlen in Supabase. Play Console, Google-Dienstkonto, Pub/Sub und ein Testkauf müssen eingerichtet beziehungsweise geprüft werden. Siehe `supabase/LIESMICH.md` und `../Version-0.95/AENDERUNGEN.md`.

Die nachstehenden Abschnitte beschreiben teilweise den historischen Teststand 0.94; insbesondere Angaben zu `billingTestMode:true` gelten für 0.95 nicht mehr.

## Installation

`Fit-After-30-Prototyp.apk` auf Android 8 oder neuer installieren. Der aktuelle Play-Kandidat hat die App-ID `ch.fitafter30.app` und `versionCode` 76. Er wird getrennt von `ch.fitafter30.prototype` installiert; Prototyp-Daten werden nicht übernommen.

`Fit-After-30.aab` ist das Paket für den Upload in die Google Play Console. `Fit-After-30-Vorschau.html` ist die eigenständige Browser-Vorschau.

## Neu in 0.94: Konto und Käufe

- **Supabase angebunden:** Projekt „Fit After 30“ in Zürich. E-Mail und Google sind in Supabase aktiviert. Der vollständige Login wurde in 0.95 noch nicht auf einem Android-Gerät geprüft.
- **Abo nur mit Konto:** Wer ohne Konto ein Abo wählt, wird zuerst zur Anmeldung geführt (Google oder E-Mail) und landet danach wieder auf der Plus-Seite. Google Play speichert die verschlüsselte Konto-Kennung am Kauf. Ein Abo schaltet nur für das eigene, angemeldete Konto frei.
- **Lifetime auch ohne Konto:** Nach dem Kauf bietet die App an, ein Konto zu erstellen. Bei der nächsten Anmeldung wird der Kauf serverseitig geprüft und mit dem Konto verknüpft.
- **Serverprüfung:** Angemeldet schickt die App jeden Play-Kauf an `verify-play-purchase`. Der Plus-Status des Kontos gilt auch auf anderen Geräten. Gehört ein Kauf zu einem anderen Konto, schaltet er nichts frei.
- **Konto löschen:** In den Einstellungen, für angemeldete Personen. Löscht Konto und gesicherte Angaben; ein Abo muss separat in Google Play gekündigt werden.
- **Testmodus:** In 0.95 deaktiviert. Für Kauf-Tests ist eine Play-Installation samt Test-Track und Dienstkonto nötig.

## Testlauf auf dem Handy (Google-Anmeldung; ältere Schritte aus 0.94)

**Vorbereitung, einmalig (du):**
1. In der [Google Cloud Console](https://console.cloud.google.com) ein Projekt anlegen, z. B. „Fit After 30“.
2. **Google Auth Platform → Branding:** App-Name „Fit After 30“ und Support-E-Mail eintragen.
3. **Zielgruppe:** „Extern“ wählen. Solange die App im Status „Testen“ ist, deine Gmail-Adresse unter „Testnutzer“ eintragen.
4. **Clients → Client erstellen:**
   - Typ: „Webanwendung“
   - Autorisierte Weiterleitungs-URI: `https://lhaiwldmhzkkhowherym.supabase.co/auth/v1/callback`
   - Client-ID und Clientschlüssel kopieren.
5. **Supabase-Dashboard → Authentication → Sign In / Providers → Google:** aktivieren, Client-ID und Clientschlüssel einfügen, speichern.
6. **Supabase → Authentication → URL Configuration → Redirect URLs:** `ch.fitafter30.app://auth` hinzufügen. Das ist auch nötig, damit der Bestätigungslink in der E-Mail zurück in die App führt.

**Ablauf auf dem Handy:**
1. APK als Update über 0.93 installieren.
2. **Profil → Konto erstellen → „Mit Google fortfahren“:** Der Browser öffnet sich. Konto wählen, danach springt die App zurück und meldet „Angemeldet als …“.
3. **Plus → Jährlich:** Erst nach Einrichtung des Play-Test-Tracks, der Produkte und des Dienstkontos testen. In 0.95 gibt es keinen Kaufsimulator.
4. **Abmelden:** Nach einem erfolgreich geprüften Testabo muss Plus ohne Konto gesperrt sein; nach erneuter Anmeldung wird die Berechtigung vom Server gelesen.
5. **Abgemeldet: Plus → Lifetime kaufen:** Erst nach Einrichtung eines echten Play-Testkaufs prüfen; die App soll danach eine Kontoverknüpfung anbieten.
6. **Anmeldung mit E-Mail:** Registrieren, Bestätigungs-E-Mail auf dem Handy öffnen, der Link führt in die App. Der eingebaute Mailversand von Supabase schickt nur wenige E-Mails pro Stunde.
7. **Profil → Konto löschen:** Danach ist das Konto im Supabase-Dashboard unter „Users“ verschwunden.

**Echte Käufe** und ihre Verknüpfung mit dem Konto lassen sich erst testen, wenn:
- die App über einen Test-Track der Play Console installiert ist,
- die Produkte angelegt sind,
- die Secrets für die Kaufprüfung in Supabase hinterlegt sind (siehe `supabase/LIESMICH.md`).

## Neu in 0.93: App-Icon

- **Motiv:** eine schräg aufsteigende Kurzhantel (Entwurf 2 aus `../App-Icon-Entwuerfe/`).
- **Heller Modus:** kräftiges Lime.
- **Dunkler Modus:** Nachtblau mit Lime-Akzenten, über `drawable-night`. Android kennt kein offizielles Dunkelmodus-Icon; ob der Launcher umschaltet, hängt vom Hersteller ab.
- **Themed Icon (ab Android 13):** Die monochrome Ebene wird vom System eingefärbt, wenn „Designsymbole“ aktiv sind.
- **Startbildschirm (Android 12+):** Das Icon erscheint auf Lime, im dunklen Modus auf Nachtblau.
- **Play Store:** Das Store-Icon (512 × 512 px) liegt im Versionsordner als `Store-Icon-512.png`.
- **Neu erzeugen:** Die Icon-Dateien in `android/app/src/main/res` werden mit `python3 ../App-Icon-Entwuerfe/_quellen/android_xml.py` erzeugt.

## Neu: Fit After 30 Plus

**Kostenlos (ohne Werbung):**
- 18 Übungen: Gehen am Platz, Armkreisen, Kniebeuge, Liegestütz auf Knien, Beckenheben, Unterarmstütz, Schultern mobilisieren, Beinheben, Bergsteiger, Seitliches Armheben, Schulterheben, Seitliche Schritte, Knieheben, Wadenheben, Brustkorb öffnen, Beinrückseite dehnen, Fersen zum Gesäss, Seitneigung.
- Die 12 Pläne, die nur aus diesen Übungen bestehen. Dazu gehören alle Einsteigerpläne.
- Eigene Trainings mit diesen Übungen, Fortschritt, Merkliste und Muskelansicht.

**Plus:**
- Alle 52 Übungen und alle 25 Pläne. Zusätzlich sind 14 Premium-Übungen mit eigenen Animationen, Muskelkarten und Anleitungen enthalten.
- Die Sammlungen „Kurzhanteln“ und „Bauch, Beine & Po“ und der Filter „Kurzhanteln“ führen zu den neuen Inhalten.
- Eigene Trainings aus allen Übungen.
- Künftige Inhalte.

**Schweizer Ausgangspreise (in der Play Console festzulegen):**
| Plan | Preis | Hinweis |
|---|---|---|
| Monatlich | CHF 4.90 | |
| Jährlich | CHF 29.90 | Hervorgehoben, 7 Tage gratis |
| Lifetime | CHF 49.– | einmalig |

Massgebend sind die in der Play Console hinterlegten Preise. Google Play liefert für den jeweiligen Store des Nutzers lokalisierte Preise und Währung; die App zeigt diese formatierten Werte an.

**In der App:**
- Gesperrte Übungen und Pläne tragen „✦ PLUS“ und öffnen beim Antippen die Plus-Seite.
- Im Baukasten für eigene Trainings sind Plus-Übungen ausgegraut.
- Die Plus-Seite bietet „Käufe wiederherstellen“ und für Abonnenten „Abo in Google Play verwalten“.

**Technik:**
- Käufe laufen über Google Play Billing (Library 9.1.0, `android/app/src/main/java/.../BillingBridge.java`).
- Bei einem Abo bestimmt die serverseitige Berechtigung den Plus-Status. Lifetime kann auf dem kaufenden Gerät lokal freigeschaltet werden. Käufe werden bestätigt.
- Die frühere Premium-Demo schaltet nichts mehr frei.

**Testmodus:** In `web/config.js` steht `billingTestMode:false`. Die Vorschau simuliert keine Zahlung.

## Google Play einrichten

1. Google-Play-Entwicklerkonto und Händlerprofil (Zahlungsprofil) anlegen.
2. Die Play-App-ID `ch.fitafter30.app` ist festgelegt. Die native `applicationId` wurde für den Beta-Build umgestellt; die Java-Namespace bleibt intern `ch.fitafter30.prototype`. Die Play-App ist getrennt von der lokalen Prototyp-App.
3. Upload-Schlüssel erzeugen und beim Build über `FA30_KEYSTORE`, `FA30_KEYSTORE_PASSWORD`, `FA30_KEY_ALIAS` und `FA30_KEY_PASSWORD` angeben. Play App Signing aktivieren.
4. `Fit-After-30.aab` in einen internen Test-Track hochladen. Käufe lassen sich erst testen, wenn die App über Play installiert ist.
5. Unter „Monetarisieren“ die Produkte anlegen:
   - Abo mit Produkt-ID `plus` und den Basisplänen `monthly` (1 Monat) und `yearly` (1 Jahr). Beim Jahresplan ein Angebot „kostenloser Testzeitraum 7 Tage“ für Neukunden anlegen.
   - Einmalkauf mit Produkt-ID `plus_lifetime`.
   - Regionale Preise in der Play Console festlegen. Die App zeigt die von Google Play lokalisierten Preise und Währungen an; bevor Play die Produktdaten liefert, zeigt sie keinen CHF-Platzhalterpreis an.
6. In der Play Console Lizenztester eintragen; sie kaufen mit Testzahlungsmitteln ohne echte Belastung.
7. Vor dem Livegang die bereits deaktivierte Testkauf-Einstellung kontrollieren, eine Datenschutzerklärung veröffentlichen und die Angaben zur Datensicherheit ausfüllen.

## Offene Punkte

- **Serverseitige Kaufprüfung:** Die Edge Function ist eingebaut und erreichbar, kann aber ohne Google-Play-Dienstkonto noch keine echten Käufe prüfen.
- **Echtgerät-Test:** Der Kaufablauf auf einem echten Gerät ist erst nach Einrichtung in der Play Console möglich.
- **Werbung:** ist bewusst nicht eingebaut.

## Quellcode und Bauen

- `web/premium.js`: kostenlose Übungen, Sperrlogik, Anbindung an Google Play Billing, Testmodus.
- `web/discovery.js`: Plus-Seite (`premiumPage`), vier neue Pläne und Sammlungen.
- `web/app.js`: Übungen, Pläne und Sperranzeigen.
- `web/motion-art.js` und `web/assets/motion/`: die acht neuen Übungsclips.
- `web/muscles.js`: zugehörige Muskelkarten.
- `Aenderungen-fuer-Claude.md`: Übergabe aller Änderungen und verbleibender Arbeiten.
- `android/`: Gradle-Projekt (Android Gradle Plugin 9.4.1, Gradle 9.6). Die Weboberfläche wird aus `web/` als Assets eingebunden.

Befehle:
- Prüfungen: `node tests/regression.cjs`
- APK und AAB: `bash build-android.sh` (JDK 17 und Android SDK nötig)
- Browser-Vorschau: `python3 build-preview.py`
