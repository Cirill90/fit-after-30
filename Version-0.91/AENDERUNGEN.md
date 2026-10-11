# Änderungsnotiz Version 0.91

Basis: Version 0.9 (`Version-0.9/Fit-After-30-Quellcode.zip`). Arbeitsordner: `fit-after-30/`.
Ziel: Premium-Stufe „Fit After 30 Plus“ mit Google Play Billing, ohne Werbung.

## Entscheidungen

- **Keine Werbung.** Werbung wurde bewusst nicht eingebaut. Sie hätte Einwilligungsbanner und Datenschutzaufwand gebracht und stört im Training.
- **18 kostenlose Übungen**, kuratiert statt „die ersten 18“. So bleiben 12 von 20 Plänen komplett kostenlos, darunter alle Einsteigerpläne.
- **Preise:**

  | Plan | Preis | Hinweis |
  |---|---|---|
  | Monatlich | CHF 4.90 | |
  | Jährlich | CHF 29.90 | hervorgehoben, 7 Tage gratis |
  | Lifetime | CHF 49.– | einmalig |

  Die Preise, die Google Play liefert, haben Vorrang.
- Käufe laufen nur über Google Play. Die alte Premium-Demo schaltet nichts mehr frei.

## Schritte

1. **Testumgebung repariert.** In 0.9 schlugen alle 35 Tests fehl, weil `tests/regression.cjs` die entfernten Dateien `figure-data.js` und `figure.js` lud.
   - Die Skriptliste wird jetzt aus `web/index.html` gelesen.
   - Die simulierte `setInterval` führt alle Intervalle aus, nicht nur das letzte.
   - Die Figurentests wurden durch Video- und Postertests ersetzt.
2. **`web/premium.js` neu erstellt** (Objekt `window.Premium`).
   - `FREE` enthält die 18 kostenlosen Übungs-IDs, `PLANS` die Preise.
   - Sperrlogik: `exerciseLocked`, `workoutLocked`.
   - Kauf und Konto: `buy`, `restore`, `manage`, `endTest`, `init`, `status`.
   - Rückmeldungen der Android-Brücke kommen über `window.onBillingUpdate(json)`. Typen: `products`, `entitlement`, `cancelled`, `error`.
   - Gespeichert wird `state.premium = {active, plan, source('play'|'test'), selected, checkedAt}`.
3. **`web/index.html`:** `premium.js` wird nach `motion-art.js` und vor `discovery.js` geladen.
4. **`web/discovery.js`:**
   - Neue Plus-Seite `premiumPage()` mit Planwahl, Kaufknopf, „Käufe wiederherstellen“, Abo-Verwaltung und der Liste „Was bleibt kostenlos?“.
   - Die alten Demo-Aktionen wurden durch `premium-plan`, `premium-buy`, `premium-restore`, `premium-manage`, `premium-test-end` und `premium-locked` ersetzt.
5. **`web/app.js`:**
   - `state.premium` hat neue Standardwerte. Beim Laden wird das alte Demo-Flag verworfen.
   - Gesperrte Übungen und Pläne zeigen das Zeichen „✦ PLUS“ und das Poster mit Schloss (`lockedArt`). Beim Antippen erscheint ein Hinweis statt des Videos.
   - Im Baukasten sind Plus-Übungen gesperrt.
   - In den Einstellungen stehen der Plus-Status und „Version 0.91“. Nach `render()` wird `Premium.init()` aufgerufen.
6. **`web/motion-art.js`:** Neue Funktion `poster(kind)` liefert das Vorschaubild (`assets/motion/<datei>.jpg`).
7. **`web/config.js`:** `billingTestMode:true`. Ohne Play-Anbindung wird der Kauf damit simuliert. **Für den Store auf `false` setzen.**
8. **`web/style.css`:** Stile für Plus am Ende angehängt, z. B. `.plus-tag`, `.plan-badge`, `.locked-art`, `.lock-badge` und `.builder-row.locked`.
9. **Android auf Gradle umgestellt** (bisher manueller Build).
   - Neue Dateien:
     - `android/settings.gradle.kts`
     - `android/build.gradle.kts`
     - `android/gradle.properties`
     - `gradlew` und Wrapper (Gradle 9.6.0)
     - `android/app/build.gradle.kts`
   - Einstellungen: AGP 9.4.1, compileSdk und targetSdk 36, minSdk 26, versionCode 68, versionName „0.91“. Die Web-Assets kommen aus `../../web`.
   - Signatur über die Umgebungsvariablen `FA30_*`. Fehlen sie, wird `../.build/prototype.keystore` verwendet.
   - Ressourcen und Manifest liegen jetzt unter `android/app/src/main/`.
10. **`BillingBridge.java` neu erstellt** (Billing Library 9.1.0, JS-Name `AndroidBilling`).
    - JS-Methoden: `available()`, `refresh(announce)`, `buy(plan)`, `manage()`.
    - Produkte: Abo `plus` mit den Basisplänen `monthly` und `yearly`, Einmalkauf `plus_lifetime`.
    - Käufe werden bestätigt (acknowledge). Der Status wird als JSON an `onBillingUpdate` gemeldet.
    - `MainActivity.java` bindet die Brücke ein und ruft `onResume` und `end` auf.
11. **`build-android.sh`:** baut jetzt mit `./gradlew assembleRelease bundleRelease` und erzeugt APK und AAB. Neu ist auch eine `.gitignore`.
12. **Neue Tests für Plus:**
    - kostenlose Übungen und Plan-Sperren
    - Plus-Seite und Freischaltung
    - Migration des alten Demo-Status
    - Kauf und Widerruf über die Brücke
    - Abfrage beim Start
    - Testmodus
    - Baukasten
    - Hinweis bei gesperrten Übungen

    Ergebnis: **37 von 37 bestanden** (`node tests/regression.cjs`).
13. **Browser-Test** der Vorschau: Die Sperren, der Testkauf und das Beenden des Testkaufs funktionieren, und die Konsole zeigt keine Fehler.
14. `README.md` und `Pruefbericht.md` wurden für 0.91 neu geschrieben. APK, AAB, Vorschau und Quellcode-ZIP liegen in diesem Ordner.

## Offen / nicht getestet

- Kein echter Play-Kauf und kein Test auf einem Gerät. Dafür müssen zuerst die Produkte in der Play Console eingerichtet sein.
- Keine serverseitige Kaufprüfung. Empfohlen ist eine Supabase-Edge-Function mit der Google Play Developer API.
- Vor dem Store-Release:
  - `billingTestMode` auf `false` setzen.
  - Die endgültige App-ID festlegen; `ch.fitafter30.prototype` eignet sich nicht für den Store.
  - Einen eigenen Upload-Schlüssel erzeugen.
  - Eine Datenschutzerklärung veröffentlichen.

## Aufgaben für GPT

Keine. Die offenen Punkte oben erfordern zuerst Schritte des Inhabers in der Play Console.
