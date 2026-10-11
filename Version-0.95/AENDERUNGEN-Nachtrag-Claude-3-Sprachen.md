# Änderungsnotiz Version 0.95 – Nachtrag Claude 3: Mehrsprachigkeit (30.09.2026)

Basis: Version 0.95 mit versionCode 76 (siehe `AENDERUNGEN-Nachtrag-GPT-Play-Beta-Vorbereitung.md`; Paket `ch.fitafter30.app`). Vor Beginn geprüft: Der Arbeitsordner `fit-after-30/` entsprach dem Quellcode-ZIP.

Die Version bleibt auf Wunsch des Inhabers **0.95**. APK, AAB, Vorschau und Quellcode-ZIP in diesem Ordner wurden überschrieben. Neu ist **versionCode 77**.

Nicht verändert wurden `AENDERUNGEN.md`, `ZWISCHENSTAND.md` und die GPT-Nachträge.

## Auftrag des Inhabers

„Bitte starte mit dem Bau einer englischen, französischen und spanischen Version“.

## Entscheidungen

- **Eine App für alle Sprachen:** Die Sprache wird zur Laufzeit gewählt; es gibt keine getrennten APKs.
  - Ohne eigene Wahl gilt die Sprache des Geräts (`navigator.languages`, in der Android-WebView die Systemsprache).
  - Nicht unterstützte Sprachen erhalten Englisch.
  - Ohne Browserumgebung, also in den Tests, gilt Deutsch.
- **Umschalten:**
  - im Profil (neue Zeile „Sprache“ mit Globus-Symbol)
  - im Onboarding oben rechts (🌐 DE)
  - Die Wahl wird unter `localStorage['fitafter30.lang']` gespeichert, getrennt vom App-Zustand.
- **Deutsch ist der Schlüssel (gettext-Prinzip):**
  - `tr('Deine Woche')` liefert die Übersetzung der aktiven Sprache; fehlt sie, erscheint der deutsche Text.
  - Platzhalter: `tr('Hallo {name}.',{name})`.
  - Einzahl/Mehrzahl: `plural(n,'{n} Übung','{n} Übungen')`.
  - `trKey('…')` markiert Texte, die erst später mit `tr()` angezeigt werden.
  - Vorteil: Der Code bleibt lesbar und deutsch, bestehende Tests laufen unverändert.
- **Gespeicherte Werte bleiben deutsch:**
  - Geschlecht (`Mann`, `Frau` …), Ziel, Erfahrung, Kategorien und Filter-IDs bleiben deutsch und werden nur für die Anzeige übersetzt.
  - Dadurch braucht es keine Datenmigration und keine Änderung am Supabase-Constraint `profiles.gender`.
- **Mitgelieferte Inhalte:**
  - `localizeContent()` in `app.js` übersetzt die Namen und Anleitungen der Übungen sowie die Titel und Untertitel der Trainings und Sammlungen.
  - Das deutsche Original bleibt unter `.de` erhalten (z. B. `ex('squat').de.name`).
  - `needsDumbbells()` prüft deshalb `.de.equipment`.
- **Verlauf:**
  - Neue Einträge speichern zusätzlich `workout` (ID).
  - Mitgelieferte Trainings erscheinen im Verlauf in der aktuellen Sprache; eigene Trainings behalten ihren Namen.
- **Zahlen und Datum:**
  - Datum über `I18N.date()` im Format der Gerätesprache.
  - Dezimalzeichen: Komma bei DE/FR/ES, Punkt bei EN (`num()`).
  - Wochentage über `I18N.day()`.
  - Einheiten bleiben kg und cm.
- **Preise:**
  - Google Play liefert die Preise in Landeswährung und Sprache.
  - Die festen CHF-Preise bleiben nur als Rückfall.
  - Mit echten Play-Preisen ersetzt „jährlich abgerechnet“ den CHF-Monatsvergleich beim Jahresabo.
- **Meldungen aus Android und Supabase:** `AdsBridge.java`, `BillingBridge.java` und die Edge Functions schicken weiterhin deutsche Texte. Die App übersetzt sie über `tr()`, auch „(Code N)“. Java und Edge Functions wurden nicht geändert.
- **Anrede:** du (EN you, FR tu, ES tú).
  - Französisch mit geschütztem Leerzeichen vor `? ! : ;`.
  - Schweizer „ss“ bleibt im Deutschen.
- **Konto:**
  - Die gewählte Sprache wird bei der Registrierung und bei jedem Profilabgleich als `lang` in den Supabase-User-Metadaten gespeichert.
  - Damit lassen sich die E-Mail-Vorlagen später je Sprache verzweigen (siehe Aufgaben).

## Schritte und Dateien

1. **Neu `web/i18n.js`:**
   - `window.I18N` mit `add`, `tr`, `set`, `locale`, `date`, `day`, `decimal`, `has`
   - globale Funktionen `tr` und `trKey`
2. **Neu `web/lang-en.js`, `lang-fr.js`, `lang-es.js`:**
   - je 723 Texte (rund 3900 Wörter Deutsch)
   - alle Übungsnamen und Anleitungen, Trainings, Sammlungen, Muskelgruppen, Plus-Seite, Serie, Konto, Fehlermeldungen
3. **`web/index.html`:** lädt `i18n.js` und die drei Sprachdateien vor `config.js`.
4. **`web/app.js`:**
   - alle sichtbaren Texte über `tr()`
   - `plural()`, `localizeContent()`, `showLanguages()`, `setLanguage()`, `historyTitle()`
   - Symbol `globe`
   - Aktionen `language` und `set-language`
   - Sprachknopf im Onboarding
   - Zeile „Sprache“ im Profil
   - Datums- und Zahlenformat
   - Auswahllisten mit deutschem `value` und übersetzter Anzeige
   - Die Desktop-Notiz und der Seitentitel werden übersetzt.
5. **`web/discovery.js`:**
   - alle Texte über `tr()`
   - Die Erfahrungs-Auswahl hat jetzt `value`-Attribute.
   - **Fehlerkorrektur:** Der Plan `db-upper` enthielt die Übung `dbtricepext`, die es nicht gibt (GPT hatte die Trizeps-Übung verworfen, die ID blieb stehen). Die Einheit zeigte dadurch eine leere Übung und eine ungültige Dauer. Die ID wurde entfernt. Der ungenutzte Clip `assets/motion/dbtricepext.*` liegt weiter im Ordner.
6. **`web/engage.js`, `premium.js`, `auth.js`, `muscles.js`, `motion-art.js`:**
   - Texte über `tr()`
   - `premium.js`: Planbezeichnungen übersetzt, neu `nativeMessage()` für Play-Fehler
   - `auth.js`: Server-Fehler übersetzt, `lang` bei der Registrierung
7. **`web/style.css`:** Stile für den Sprachknopf und die Sprachliste.
8. **Neu `tests/i18n-keys.cjs`:**
   - sammelt alle Schlüssel: `tr`- und `trKey`-Literale, `plural`, Inhalte der Übungen, Trainings, Muskeln und Pläne sowie eine Liste gespeicherter Werte und Server- oder Android-Meldungen
   - `node tests/i18n-keys.cjs --missing -v` zeigt fehlende Übersetzungen.
9. **`tests/regression.cjs`:**
   - `localStorage` im Testaufbau nach Schlüssel getrennt, Option `navigator`
   - 4 neue Tests:
     - Vollständigkeit und Platzhalter aller Übersetzungen
     - Spracherkennung
     - Umschalten mit Inhalten, Verlauf, Filter und gespeicherten Werten
     - Übersetzung von Android- und Play-Meldungen sowie Dezimalzeichen
10. **`android/app/build.gradle.kts`:** versionCode 77.
11. **`README.md`:** Abschnitt zur Mehrsprachigkeit.

## Testergebnisse

- `node tests/regression.cjs`: **56 von 56 bestanden**.
- `node tests/i18n-keys.cjs --missing`: EN, FR und ES je 0 fehlend.
- **Browser (375 px):**
  - Alle Bildschirme, alle 52 Übungsfenster, alle Trainings und Sammlungen, Fenster, Training und Abschluss in EN, FR und ES durchlaufen.
  - Ein Protokoll fehlender Schlüssel fand keine echten Lücken.
  - Layout mit den längeren FR- und ES-Texten ohne Überlauf geprüft; keine Konsolenfehler.
- **Build:**
  - `build-android.sh` erfolgreich.
  - APK `ch.fitafter30.app`, versionCode 77, versionName 0.95, Signatur geprüft.
  - Sprachdateien in den Assets enthalten.
  - Vorschau neu erzeugt, die Sprachdateien sind eingebettet.
- Der Arbeitsordner entspricht dem neuen Quellcode-ZIP. Neu dazugekommen sind nur `i18n.js`, die drei `lang-*.js` und `tests/i18n-keys.cjs`.

## Offen / nicht getestet

- **Kein Gerätetest:** Übernahme der Handysprache in der Android-WebView und Sprachwechsel auf dem Gerät.
- **Fachliche Prüfung:**
  - Die Übersetzungen stammen von Claude.
  - Vor dem Store sollten Muttersprachler vor allem die Übungsanleitungen prüfen (Sicherheitshinweise).
  - „Divers“ ist als „Non-binary / Non binaire / No binario“ übersetzt.
- **Supabase-E-Mails** (Bestätigung, Passwort) sind weiterhin nur deutsch.
- **Play Store:** Store-Eintrag, Screenshots und Datenschutzerklärung gibt es nur auf Deutsch bzw. noch gar nicht.
- **Unverändert:** Für die Google-Anmeldung im Paket `ch.fitafter30.app` muss `ch.fitafter30.app://auth` in Supabase als Redirect-URL erlaubt sein (offen laut GPT-Nachtrag).
- **Masseinheiten:** Es gibt nur metrische Einheiten (kg, cm), auch auf Englisch.

## Aufgaben für GPT

- [ ] **Regel für neue Texte (dauerhaft)**
  - Ziel: Jeder neue sichtbare Text steht in `tr('…')` bzw. `plural()` und hat Einträge in `web/lang-en.js`, `lang-fr.js` und `lang-es.js`.
  - Dateien: `web/*.js`, `web/lang-*.js`
  - Abnahme: `node tests/i18n-keys.cjs --missing` meldet 0; `node tests/regression.cjs` ist grün.
- [ ] **Play-Store-Einträge auf EN, FR und ES**, nachdem der deutsche Eintrag fertig ist
  - Ziel: Kurzbeschreibung, vollständige Beschreibung und Screenshots je Sprache (Screenshots mit der Sprachwahl im Profil aufnehmen).
  - Dateien: Play Console; Texte als Datei in `Version-0.95/`
  - Abnahme: Die Play Console zeigt vier Sprachen ohne Warnungen.
- [ ] **Supabase-E-Mail-Vorlagen mehrsprachig**
  - Ziel: In Authentication → Email Templates (Confirm signup, Reset password) mit `{{ if eq .Data.lang "en" }}…{{ else if eq .Data.lang "fr" }}…{{ end }}` verzweigen, Standard Deutsch.
  - Dateien: Supabase-Dashboard; Vorlagen als Kopie in `fit-after-30/supabase/`
  - Abnahme: Eine Test-Registrierung mit App-Sprache EN erhält eine englische E-Mail.
