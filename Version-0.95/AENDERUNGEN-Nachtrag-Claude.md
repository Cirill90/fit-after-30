# Änderungsnotiz Version 0.95 – Nachtrag Claude (30.09.2026)

Basis: Version 0.95 von GPT (`AENDERUNGEN.md` in diesem Ordner, Stand 29.09.2026). Arbeitsordner: `fit-after-30/`.
Auf Wunsch des Inhabers bleibt die Versionsnummer **0.95**; APK, AAB, Vorschau und Quellcode-ZIP in diesem Ordner wurden überschrieben. Bei weiteren Änderungen gilt diese Anweisung weiter: Version 0.95 überschreiben, nicht 0.96 anlegen.

- `versionCode` wurde von 72 auf **73** erhöht, damit die neue APK als Update über die alte 0.95 installiert werden kann.
- `versionName` bleibt 0.95.

**Nicht gelöscht und nicht verändert:**
- `ZWISCHENSTAND.md` (GPT-Notiz zur Play Console, im Projektstamm und in diesem Ordner)
- `AENDERUNGEN.md` von GPT

## Wünsche des Inhabers (Vorlagen: Screenshots einer Konkurrenz-App)

1. Plus-Hinweis als Popup, der kostenlosen Nutzern ab und zu erscheint, mit Foto einer trainierenden Person.
2. Tagesserie wie bei Yazio: 10 Diamanten pro Serientag. Mit Diamanten lässt sich Serienschutz (Streak-Freeze) kaufen, der trainingsfreie Tage überbrückt.
3. Plus-Workout per Werbevideo einmal freischalten, alternativ Plus nutzen.

## Entscheidungen (Claude, in Absprache)

- **Fotos:**
  - Zwei freie Pexels-Fotos (Pexels-Lizenz: kostenlos, kommerziell, ohne Namensnennung). Der Inhaber hat den Download bestätigt.
    - Mann in Kniehebe-Pose: Camviu Studio, pexels.com/photo/20110495
    - Frau in Kniebeuge: Andrea Musto, pexels.com/photo/30246178
  - Hintergrund lokal entfernt, als WebP gespeichert.
  - Welches Foto erscheint:
    - Geschlecht im Profil „weiblich“ → Frau
    - Geschlecht im Profil „männlich“ → Mann
    - sonst abwechselnd
- **Plus-Hinweis:** frühestens beim 3. App-Start, danach höchstens alle 3 Tage, nur für kostenlose Nutzer, nie über einem anderen Fenster.
- **Tagesserie:**
  - Tage mit mindestens einem abgeschlossenen Training in Folge.
  - Heute ohne Training unterbricht noch nicht.
  - Geschützte Tage überbrücken die Serie, zählen aber nicht mit.
  - Die Serie wird aus dem bestehenden Verlauf berechnet; bisherige Trainings zählen also.
- **Diamanten:**
  - 10 pro Tag, einmal täglich beim ersten abgeschlossenen Training, ab dieser Version.
  - Nicht käuflich und ohne Geldwert.
  - Werte anpassbar in `web/engage.js` (`DIAMONDS_PER_DAY`, `FREEZE_PRICE`, `FREEZE_MAX`).
- **Serienschutz:**
  - Kostet 20 Diamanten, höchstens 3 auf Vorrat.
  - Wird beim nächsten Öffnen automatisch für verpasste Tage eingesetzt, aber nur, wenn der Vorrat für die ganze Lücke reicht. Sonst bleibt er erhalten.
- **Werbe-Freischaltung:**
  - Google AdMob, Video mit Belohnung (Rewarded).
  - Gilt für dieses Workout bis Mitternacht, höchstens 3 Freischaltungen pro Tag.
  - Ohne AdMob-Konto laufen offizielle Test-IDs von Google: Testvideos, keine Einnahmen.
  - Vor dem Livegang braucht es ein AdMob-Konto und eigene IDs.
  - Einwilligung (DSGVO/DSG) über die User Messaging Platform von Google.

## Schritte

1. **Neu `web/engage.js`** (Objekt `window.Engage`):
   - Tagesserie: `current`, `autoFreeze`, `reward`, `buyFreeze`, Serienseite `page`, Anzeige im Kopf `badge`
   - Plus-Hinweis: `promoDue`, `showPromo`, `onStart`
   - Werbe-Freischaltung: `lockedSheet`, `watchAd`, `hasPass`, Rückmeldung `window.onAdUpdate`
   - Speicherbereinigung: `cleanStreak`, `cleanPromo`, `cleanPasses`
2. **`web/index.html`:** `engage.js` wird nach `premium.js` geladen.
3. **`web/app.js`:**
   - Neue Zustände `streak`, `promo` und `passes` in `defaults()` und `load()`.
   - Serien-Knopf im Kopf.
   - Seite `streak` in `render()` und in der Zurück-Logik.
   - `complete()` schreibt die Diamanten gut; der Abschlussbildschirm zeigt die Serienkarte.
   - `start()` öffnet bei gesperrten Workouts das Freischalt-Fenster statt direkt die Plus-Seite.
   - Nach `Premium.init()` folgt `Engage.onStart()`.
   - Neues Symbol `lock`.
   - Plus-Kennzeichen im Workout-Detail und beim Übungsfenster über `exLocked()`.
4. **`web/discovery.js`:**
   - `isLocked` berücksichtigt die Werbe-Freischaltung, neu ist `exLocked`.
   - Neue Aktionen: `streak`, `buy-freeze`, `streak-start`, `promo-close`, `promo-open`, `watch-ad`, `premium-locked-open`.
5. **`web/style.css`:** Stile für Serie, Diamanten, Plus-Hinweis und Freischalt-Fenster.
6. **`web/assets/promo/plus-mann.webp`, `plus-frau.webp`:** ausgeschnittene Fotos, je rund 34 KB.
7. **Android:**
   - Neu `AdsBridge.java` (JS-Name `AndroidAds`: `available()`, `load()`, `show()`).
   - `MainActivity.java` bindet die Brücke ein und ruft `ads.start()` auf.
   - `AndroidManifest.xml`: AdMob-App-ID als meta-data.
   - `build.gradle.kts`:
     - `play-services-ads` 25.5.0 und `user-messaging-platform` 4.0.0
     - `resValue` für `admob_app_id` und `admob_rewarded_id`; eigene IDs über `FA30_ADMOB_APP_ID` und `FA30_ADMOB_REWARDED_ID`
     - `buildFeatures.resValues`
     - `versionCode` 73
8. **`tests/regression.cjs`:**
   - Test „Locked workout …“ an das Freischalt-Fenster angepasst.
   - 7 neue Tests: Serie mit Diamanten, Serienbruch, Serienschutz kaufen und automatisch einsetzen, Schutz reicht nicht für die Lücke, Häufigkeit und Bildwahl des Plus-Hinweises, Werbe-Freischaltung für heute, Tageslimit.
   - Ergebnis: **52 von 52 bestanden**.
9. **Browser-Vorschau (375 px) geprüft:** Serien-Knopf, Serienseite, beide Varianten des Plus-Hinweises, Freischalt-Fenster und Serienkarte nach dem Training werden angezeigt; keine Konsolenfehler.

## Offen / nicht getestet

- Kein Gerätetest: Werbevideo, Einwilligungsfenster und Rückkehr in die App sind ungeprüft.
- **AdMob:**
  - Vor dem Store sind ein AdMob-Konto, eigene App- und Anzeigen-IDs, ein Einwilligungsformular in AdMob, die Datei `app-ads.txt` und angepasste Angaben zur Datensicherheit in der Play Console nötig („Enthält Werbung“, Werbe-ID).
  - Die APK ist durch das AdMob-SDK etwa 3,7 MB grösser.
- Serie, Diamanten und Freischaltungen werden nur lokal gespeichert und nicht mit Supabase synchronisiert. Bei einem Gerätewechsel gehen sie verloren; sie lassen sich lokal manipulieren (unkritisch, weil ohne Geldwert).
- Tageswechsel bei geöffneter App: Der Serienschutz wird erst beim nächsten Start eingesetzt.
- Die offenen Punkte zur Play Console aus `ZWISCHENSTAND.md` bleiben unverändert offen.

## Aufgaben für GPT

Keine neuen. Die Aufgaben aus `ZWISCHENSTAND.md` (Play Console, App-ID `ch.fitafter30.app`, Dienstkonto) gelten weiter.
