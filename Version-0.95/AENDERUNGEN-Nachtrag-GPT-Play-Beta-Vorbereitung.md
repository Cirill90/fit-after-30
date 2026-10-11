# Google-Play-Beta-Vorbereitung

Datum: 30.09.2026. Basis: Version 0.95, versionCode 75. VersionName bleibt 0.95; Play-Kandidat auf versionCode 76.

## Play Console

- App-Erstellungsformular geöffnet; Name „Fit After 30“, Paketname `ch.fitafter30.app`, Standardsprache Deutsch (de-DE), Kategorie App und kostenlos vorausgefüllt.
- Google meldet: Paketname wurde im Konto registriert und kann zum Erstellen der App verwendet werden.
- Die beiden rechtlichen Erklärungen im Formular (Programmpolicy und US-Exportregeln) bleiben unbestätigt. Der Kontoinhaber muss sie selbst prüfen/ankreuzen und „App erstellen“ ausführen.
- Noch kein App-Datensatz erstellt, kein AAB hochgeladen, keine Testversion veröffentlicht.

## Build-Anpassungen

- `android/app/build.gradle.kts`: Play `applicationId` auf `ch.fitafter30.app`; `versionCode` 76. Java-namespace und Quellpaket `ch.fitafter30.prototype` bleiben intern unverändert.
- `MainActivity.java`, `AndroidManifest.xml`, `web/config.js`: Auth-Callback-Scheme auf `ch.fitafter30.app://auth` umgestellt.
- README aktualisiert; Prototyp und Play-App sind separate Android-Installationen. Datenübernahme zwischen Paketkennungen findet nicht statt.
- `Version-0.95/Fit-After-30.aab` ist für den internen Play-Test vorgesehen; APK bleibt zusätzlich für lokale Installation. Package/version verified from APK: `ch.fitafter30.app`, versionCode 76, versionName 0.95. APK signature verification passed; AAB signature check passed (self-signed upload key is expected at this stage).
- The app suite passes 52/52 regression checks after updating one stale expected workout-collection count from 24 to 25. Android release build (`assembleRelease`, `bundleRelease`) and HTML preview build completed successfully.
- App-creation page is staged with the selected fields and open for owner handoff. Neither legal checkbox is ticked; no app record, bundle upload, or testing release has been submitted.

## Offene Beta-Voraussetzungen

- Nach dem App-Datensatz AAB in „Interne Tests“ hochladen, Tester hinzufügen und den Release an interne Tester ausrollen. Das ist noch nicht geschehen.
- Neue Personal-Accounts müssen vor Produktionszugang einen geschlossenen Test mit mindestens 12 angemeldeten Testern über 14 aufeinanderfolgende Tage durchführen; ein interner Test ist ein optionaler früher Schritt. Quelle: https://support.google.com/googleplay/android-developer/answer/14151465?hl=de
- Für Anmeldung/Passwortlink muss `ch.fitafter30.app://auth` in Supabase Authentication → URL Configuration → Redirect URLs erlaubt werden. Supabase wurde nicht verändert.
- Kaufprüfung ist noch nicht testbereit: Dienstkonto/Play-Zugriff, Supabase-Secrets sowie RTDN und Play-Produkte sind weiterhin offen. Die Beta kann Training, Übungen und UI testen; echte Play-Käufe sind nicht als funktionierend bestätigt.
- Für geschlossene Tests und Produktion Store-Listing, Datenschutzerklärung, Data-Safety-Angaben und übrige App-Content-Erklärungen ausfüllen. Für einen rein internen Test ist die Data-Safety-Erklärung nach Googles Hilfe ausgenommen.
- Die deutsche Store-Auflistung zuerst fertigstellen; zusätzliche Sprachen können danach ergänzt werden.

## Aufgaben nach Erstellen des Play-Eintrags

- [ ] In der Play Console zuerst die beiden Erklärungen zu Richtlinien und US-Exportregeln selbst prüfen und bestätigen, dann „App erstellen“; Abnahme: App-Datensatz sichtbar.
- [ ] AAB 0.95 (versionCode 76) in internen Test hochladen; Abnahme: Google akzeptiert das Paket und zeigt den Build im Track.
- [ ] Interne Tester hinzufügen und Opt-in-Link bereitstellen; Abnahme: Tester können über Play installieren.
- [ ] Vor geschlossenem Test Redirect-Freigabe und Login-Rückkehr auf Gerät prüfen.
- [ ] Vor Kaufprüfung Play-Produkt-IDs und Supabase-/Dienstkonto-Konfiguration vervollständigen; keine Geheimnisse in Notizen oder ZIP speichern.
