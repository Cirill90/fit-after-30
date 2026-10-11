# Prüfbericht – Fit After 30 0.4

## Grundlage

Geprüft wurde die vom Nutzer bereitgestellte Version 0.3 aus `Fit-After-30-Quellcode.zip`. Das Archiv und die danebenliegende Quellcode-Kopie hatten identische Inhalte. Die Änderungen entstanden in einer separaten Arbeitskopie.

## Festgestellte und behobene Fehler

| Bereich | Befund | Änderung |
|---|---|---|
| Pausenfigur | Ballradius und -höhe wurden im Rhythmus verändert; Hüfte wippte zusätzlich | Ball und Sitzposition fest, langsame Tassenbewegung bleibt |
| Gespeicherte Daten | Falscher Typ beim Namen und leere Verlaufsobjekte konnten Ansichten abbrechen | Typen-/Werteprüfung beim Laden, gültige Daten bleiben erhalten |
| Profil | Nichtnumerische Eingaben wurden wie leere Felder behandelt | Eigene Fehlermeldung, bestehender Wert bleibt erhalten |
| Workout-Editor | Wiederholte Übungs-IDs verschwanden, da ein Wörterbuch die Reihenfolge ersetzte | Zusätzliche geordnete Liste erhält Mehrfachvorkommen |
| Workout-Editor | Nach Eingabe von 0 aktualisierte sich die Auswahl nicht mehr | Auswahl über vorhandenen Schlüssel statt Wahrheitswert prüfen |
| Suche | Suchbegriff konnte unsichtbar in Training weiterwirken | Suchfilter auf Entdecken begrenzt |
| Timer | Uhrzeitänderungen und lange Unterbrechungen konnten die erfasste Zeit verfälschen | Monotone Uhr; bei langer Unterbrechung pausieren |
| Pausensteuerung | Programmatisch war ein Wechsel trotz Pause möglich | Zustand prüfen, Bedienelemente sperren |
| Speicherung | Fehler beim Schreiben konnten von Erfolgsmeldungen überdeckt werden | Rückgabestatus auswerten, ehrlich zwischen Sitzung und Speicherung unterscheiden |
| Passwort zurücksetzen | Rücksprung wurde als normale Anmeldung behandelt | Recovery-Modus und Formular für neues Passwort ergänzt |

Zusätzlich: kein Muskelblinken; natürliche Proportionen und Sportkleidung; ruhige Listen; nächste Übung in der Pause; genaue Verlaufszeiten statt mindestens einer Minute.

## Automatisierte Prüfungen

Ausführung: `node tests/regression.cjs` (Node.js, simulierte DOM-/Speicherobjekte, ohne externe Dienste).

PASS Startup and all main screens render
PASS Corrupted storage members do not crash report
PASS Valid old profile and training data survive migration
PASS Invalid numeric profile input is rejected, not silently erased
PASS Comma decimal weight and one entry per date
PASS Workout times contain no final rest
PASS Hidden discover search cannot filter training tab
PASS Timed exercise completes and enters rest
PASS Rest finishes without adding completed exercises
PASS Paused timer and next action preserve state
PASS Backgrounding pauses the training
PASS Suspended timer does not count long gap as activity
PASS Modal time is excluded from workout
PASS Previous/repeat never counts an exercise twice
PASS Skip all exercises does not create history
PASS Completed workout saved exactly once
PASS Storage failure is not reported as saved
PASS Repeated exercises retained when editing a template
PASS Zero input can be corrected without losing selection
PASS Rest screen announces the next exercise
PASS Recovery callback is distinguished from login
PASS All illustrations: finite SVGs and constant layer count across 121 phases
PASS Ball geometry is identical in every animation phase
PASS Figure accessible labels escape markup
PASS Runtime animation freezes when paused and resumes without a jump

25 passed; 0 failed


Die Geometrieprüfung erzeugt jede der elf Figuren in 121 Phasen. Die Ballprüfung vergleicht den Ballpfad in 100 Phasen auf identische Form; ein weiterer Test prüft Anhalten und Fortsetzen der laufenden Animation.

## Paket und Darstellung

- Android-Build erfolgreich, versionCode 4 / versionName 0.4.0, minSdk 26 / targetSdk 36.
- APK-Signatur mit apksigner validiert (v2/v3).
- Signaturfingerabdruck entspricht exakt der bereitgestellten 0.3-APK; Update unter derselben App-ID möglich.
- Neue SVG-Trainerfiguren in sechs Ansichten als Rasterbilder gerendert und visuell kontrolliert.

## Offene Prüfungen

Kein echter Android-/Touch-Durchlauf, keine vollständige interaktive Browserprüfung. Die lokale Browservorschau war zuvor durch eine Sicherheitsrichtlinie blockiert; diese Sperre wurde nicht umgangen. Daher sind Gerätespezifika (Tastatur, Kameraaussparung, Zurück-Geste, Klang) weiterhin auf einem Gerät zu prüfen. Google/E-Mail-Anmeldung und Passwort-Rücksetzung wurden nicht gegen einen realen Supabase-Dienst ausgeführt, da keine Kontokonfiguration vorliegt. Die Tests prüfen keine fachliche Korrektheit der Trainingspläne.
