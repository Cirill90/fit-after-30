# Hinweise für KI-Assistenten (Claude, GPT/Codex)

- Projekt: Android-App „Fit After 30“ (WebView). Weboberfläche in `fit-after-30/web`, Android-Projekt in `fit-after-30/android`, Tests mit `node fit-after-30/tests/regression.cjs`.
- Jede ausgelieferte Version liegt in einem eigenen Ordner `Version-X.Y/`.
- **Pflicht bei jeder Änderung:** In den Ordner der jeweiligen Version eine Datei `AENDERUNGEN.md` legen. Sie beschreibt:
  - die Basisversion,
  - die getroffenen Entscheidungen,
  - alle Schritte mit den betroffenen Dateien,
  - die Testergebnisse,
  - offene oder nicht getestete Punkte.

  So kann der jeweils andere Assistent nachvollziehen, was geändert wurde.
- **Aufgaben übergeben:** Wenn nötig, enthält die Notiz am Ende einen Abschnitt „Aufgaben für GPT“ (bzw. „Aufgaben für Claude“).
  - Jede Aufgabe ist konkret und steht als Checkliste mit Ziel, betroffenen Dateien und Abnahmekriterium.
  - Wer eine Aufgabe erledigt, hakt sie ab und dokumentiert sie in der `AENDERUNGEN.md` der eigenen neuen Version.
- Vor neuen Änderungen die `AENDERUNGEN.md` der neuesten Version lesen, einschliesslich der offenen Aufgaben.
- Der Arbeitsordner `fit-after-30/` muss nach jeder Version genau dem Stand im Quellcode-ZIP der neuesten Version entsprechen. Nicht nur ins ZIP packen.
- `fit-after-30/.build/prototype.keystore` nicht löschen. Er ist der Signaturschlüssel für Updates des Prototyps.
- Supabase: Für die App gibt es ein eigenes Projekt „Fit After 30“ (`lhaiwldmhzkkhowherym`, Zürich). Stand und offene Schritte stehen in `fit-after-30/supabase/LIESMICH.md`. Das Projekt „Fraghelfi Live“ gehört nicht zur App; der Inhaber hat es eingestellt und löscht es selbst. Datenbankänderungen immer auch als Datei in `fit-after-30/supabase/migrations/` ablegen.
- App-Icon: Die Dateien `res/drawable*/ic_launcher_*.xml` werden mit `App-Icon-Entwuerfe/_quellen/android_xml.py` erzeugt und nicht von Hand geändert.
- **Versionsnummer bleibt 0.95** (Anweisung des Inhabers vom 30.09.2026): Neue Arbeiten überschreiben APK, AAB, Vorschau und Quellcode-ZIP in `Version-0.95/`. Keinen Ordner 0.96 anlegen, bis der Inhaber es anders sagt. Nur `versionCode` erhöhen, damit Updates installierbar bleiben. Jede weitere Arbeit bekommt eine eigene Nachtrags-Notiz in `Version-0.95/`; bestehende Notizen (`AENDERUNGEN.md`, `ZWISCHENSTAND.md`) nicht löschen oder überschreiben.
- **Mehrsprachigkeit (seit 0.95, versionCode 77):** Die App gibt es auf Deutsch, Englisch, Französisch und Spanisch. Jeder sichtbare Text steht im Code auf Deutsch in `tr('…')` (bzw. `plural()`/`trKey()`) und braucht Einträge in `web/lang-en.js`, `lang-fr.js` und `lang-es.js`. Prüfen mit `node fit-after-30/tests/i18n-keys.cjs --missing -v`. Gespeicherte Werte (Geschlecht, Ziel, Erfahrung, Kategorien) bleiben deutsch und werden nur bei der Anzeige übersetzt.
- Sprache: Deutsch.
