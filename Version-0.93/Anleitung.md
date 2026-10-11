# Fit After 30 – Version 0.93

## Installation

`Fit-After-30-Prototyp.apk` als Update auf Android 8 oder neuer installieren. App-ID `ch.fitafter30.prototype` und Signaturschlüssel bleiben gleich; `versionCode` ist 70. Die bestehende App nicht deinstallieren, damit lokale Trainingsdaten erhalten bleiben.

`Fit-After-30.aab` ist das Paket für den Upload in die Google Play Console. `Fit-After-30-Vorschau.html` ist die eigenständige Browser-Vorschau.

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
- Alle 38 Übungen und alle 24 Pläne. Neu sind acht Kurzhantelübungen mit eigenen Animationen, Muskelkarten und Anleitungen sowie vier neue Pläne.
- Die Sammlungen „Kurzhanteln“ und „Bauch, Beine & Po“ und der Filter „Kurzhanteln“ führen zu den neuen Inhalten.
- Eigene Trainings aus allen Übungen.
- Künftige Inhalte.

**Preise:**
| Plan | Preis | Hinweis |
|---|---|---|
| Monatlich | CHF 4.90 | |
| Jährlich | CHF 29.90 | Hervorgehoben, 7 Tage gratis |
| Lifetime | CHF 49.– | einmalig |

Massgebend sind die in der Play Console hinterlegten Preise; die App zeigt die Preise an, die Google Play liefert.

**In der App:**
- Gesperrte Übungen und Pläne tragen „✦ PLUS“ und öffnen beim Antippen die Plus-Seite.
- Im Baukasten für eigene Trainings sind Plus-Übungen ausgegraut.
- Die Plus-Seite bietet „Käufe wiederherstellen“ und für Abonnenten „Abo in Google Play verwalten“.

**Technik:**
- Käufe laufen über Google Play Billing (Library 9.1.0, `android/app/src/main/java/.../BillingBridge.java`).
- Der Plus-Status wird bei jedem Start und bei jeder Rückkehr in die App aus den Play-Käufen neu bestimmt. Käufe werden bestätigt, sonst erstattet Google sie nach drei Tagen automatisch.
- Die frühere Premium-Demo schaltet nichts mehr frei.

**Testmodus:** In `web/config.js` steht `billingTestMode:true`. Ist die App nicht aus Google Play installiert oder sind die Produkte noch nicht eingerichtet, wird ein Kauf ohne Zahlung simuliert und lässt sich auf der Plus-Seite wieder beenden. **Für die Store-Version auf `false` setzen.**

## Google Play einrichten

1. Google-Play-Entwicklerkonto und Händlerprofil (Zahlungsprofil) anlegen.
2. Endgültige App-ID festlegen. Sie ist nach dem ersten Upload nicht mehr änderbar; `ch.fitafter30.prototype` eignet sich nicht für den Store. Dazu `applicationId` und `namespace` in `android/app/build.gradle.kts` anpassen. Eine neue App-ID gilt als neue App.
3. Upload-Schlüssel erzeugen und beim Build über `FA30_KEYSTORE`, `FA30_KEYSTORE_PASSWORD`, `FA30_KEY_ALIAS` und `FA30_KEY_PASSWORD` angeben. Play App Signing aktivieren.
4. `Fit-After-30.aab` in einen internen Test-Track hochladen. Käufe lassen sich erst testen, wenn die App über Play installiert ist.
5. Unter „Monetarisieren“ die Produkte anlegen:
   - Abo mit Produkt-ID `plus` und den Basisplänen `monthly` (1 Monat, CHF 4.90) und `yearly` (1 Jahr, CHF 29.90). Beim Jahresplan ein Angebot „kostenloser Testzeitraum 7 Tage“ für Neukunden anlegen.
   - Einmalkauf mit Produkt-ID `plus_lifetime` (CHF 49.–).
6. In der Play Console Lizenztester eintragen; sie kaufen mit Testzahlungsmitteln ohne echte Belastung.
7. Vor dem Livegang `billingTestMode` auf `false` setzen, eine Datenschutzerklärung veröffentlichen und die Angaben zur Datensicherheit ausfüllen.

## Offene Punkte

- **Serverseitige Kaufprüfung:** Käufe werden nur auf dem Gerät geprüft. Für mehr Sicherheit sollten die Kauf-Tokens serverseitig geprüft werden, zum Beispiel über eine Supabase-Edge-Function mit der Google Play Developer API. Ohne Prüfung lässt sich die Sperre auf manipulierten Geräten umgehen.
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
