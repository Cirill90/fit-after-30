# Änderungsnotiz Version 0.95 – GPT Plus-Erweiterung (30.09.2026)

Basis: Version 0.95 mit versionCode 74. Die Versionsbezeichnung bleibt 0.95; der versionCode wurde für installierbare Updates auf 75 erhöht. Paketkennung und vorhandener Prototyp-Signaturschlüssel bleiben gleich.

## Umfang

- Die App enthält nun **52 Übungen**: 18 kostenlose und 34 Plus-Übungen. Die 14 neuen Plus-Übungen umfassen vier Übungen für den Oberkörper, zwei für den Core und acht für Beine/Gesäss. Damit liegt die Bibliothek im gewünschten Zielbereich von 50–55 Übungen für Plus-Nutzer.
- 14 neue Bewegungsclips wurden erstellt und eingebunden. Ein zusätzlicher Clip aktualisiert das bestehende Kurzhantel-Schulterdrücken.
- Alle 14 neuen Übungen haben Einträge in der Muskelkarte, Anleitungen und sind standardmässig Plus-gesperrt. Die 18 Gratisübungen und die bestehenden Einsteigerpläne bleiben kostenlos.
- Eine erste Trizeps-Überkopfanimation wurde beim Sichtcheck verworfen, weil die Figur in der Bewegung stattdessen Schulterdrücken zeigte. Dieser Inhalt wurde nicht als Trizepsübung ausgeliefert. Der Clip wurde nur zur Aktualisierung des bestehenden Schulterdrückens verwendet.

## Neue Übungen

1. Kurzhantel-Floor-Press
2. Einarmiges Rudern mit Kurzhantel
3. Seitheben mit Kurzhanteln
4. Hammer-Curls
5. Step-up auf eine stabile Erhöhung
6. Einbeiniges Kreuzheben mit Kurzhantel
7. Sumo-Kniebeuge mit Kurzhantel
8. Seitstütz mit Hüftheben
9. Reverse Crunch
10. Beckenheben mit Marsch
11. Seitliches Beinheben im Liegen
12. Donkey Kick im Vierfüsslerstand
13. Wandsitz
14. Einbeiniges Wadenheben

Ganzkörper- und Bodenposen wurden in 1:1-Animationen im Stil der App-Figur ausgearbeitet. Die generierten Clips liegen in 1440 × 1440 px vor und wurden für die WebView auf 720 × 720 px, H.264 und 24 fps optimiert. Alle neuen Übungen haben zusätzlich ein passendes JPG-Poster.

## Geänderte Dateien

- `fit-after-30/web/app.js`: 14 Übungsdatensätze; Messgrössen, Gerätekategorien und Plus-Sperre.
- `fit-after-30/web/muscles.js`: Aktivierungsbereiche für alle neuen Übungen.
- `fit-after-30/web/motion-art.js`: Zuordnung der neuen Bewegungsclips.
- `fit-after-30/web/discovery.js`: vier Plus-Pläne für Kurzhantel-/BBP-Inhalte aktualisiert; Core-Plus-Plan ergänzt; Core-Sammlung im Entdecken-Bereich ergänzt.
- `fit-after-30/web/assets/motion/`: 14 neue MP4-/JPG-Paare; Schulterdrück-Clip und Poster erneuert.
- `fit-after-30/android/app/build.gradle.kts`: versionCode 75.
- `fit-after-30/README.md`: Übungs- und Planzahlen aktualisiert.
- `fit-after-30/tests/regression.cjs`: bestehende Mengenannahmen an den neuen Katalog angepasst; keine neuen Tests ergänzt.

## Erzeugte Dateien und Prüfstand

- `Fit-After-30-Prototyp.apk`, `Fit-After-30.aab`, `Fit-After-30-Vorschau.html` und `Fit-After-30-Quellcode.zip` in diesem Ordner wurden aktualisiert.
- JavaScript-Syntaxprüfung (`node --check`) für App, Entdecken, Muskelkarten, Animationen und Regressionstest-Datei: erfolgreich.
- Android Release-Build: erfolgreich. Die APK-Signaturprüfung aus `build-android.sh` war erfolgreich.
- Die Browser-Vorschau wurde neu erzeugt.
- Die Regressionstest-Suite wurde in diesem Schritt nicht ausgeführt. Ein Android-Gerätetest der neuen Übungen steht noch aus.
- `.build/prototype.keystore` bleibt im Arbeitsordner erhalten.

## Aufgaben für Claude

- [ ] Auf einem Android-Gerät die 14 neuen Clips und das aktualisierte Schulterdrücken im Übungsdialog ansehen; auf korrekte Wiederholung und passende Poster achten.
- [ ] Vor einer Beta die Übungsanleitungen und Belastungsangaben fachlich prüfen lassen.
- [ ] Die nach diesem Nachtrag angepasste Version unter der Bezeichnung 0.95 weiterführen, bis der Inhaber eine andere Versionsnummer vorgibt.
