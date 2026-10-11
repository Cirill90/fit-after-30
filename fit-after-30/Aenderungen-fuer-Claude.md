# Historischer Stand vor 0.94

Diese Datei dokumentiert frühere Arbeiten. Der aktuelle Stand steht in `../Version-0.95/AENDERUNGEN.md` und `supabase/LIESMICH.md`.

# Fit After 30 – Übergabe Version 0.92

## Ausgangspunkt

- Basis: Version 0.91 aus `/home/cirill/Dokumente/Fitness App 30+/fit-after-30`.
- Paket-ID bleibt `ch.fitafter30.prototype`; `versionCode` wird 69, `versionName` 0.92.
- Die vorhandenen 30 Higgsfield-Animationen und die Premium-/Billing-Vorbereitung aus 0.91 bleiben erhalten.
- Die Supabase-URL und der öffentliche Schlüssel bleiben leer; `billingTestMode:true` ist weiterhin nur für den Prototyp aktiv. Keine echte Kaufprüfung in dieser Version.

## Schritt 1: Übungsbestand und Quellen

- Altbestand: 30 Übungen, darunter 5 mit Gruppenzuordnung `Core` und 8 mit `Beine`.
- Als fachliche Orientierung geprüft: [ACE Exercise Library: Dumbbells](https://www.acefitness.org/resources/everyone/exercise-library/equipment/dumbbells/) und [wger REST API/Dokumentation](https://wger.readthedocs.io/en/stable/).
- ACE bietet detaillierte Beschreibungen und Körperregionen; wger ist eine offene Übungsdatenbank mit API. Keine Bilder, Videos oder Beschreibungstexte aus diesen Quellen übernommen. Die App-Metadaten wurden neu formuliert und die Clips eigens generiert. Bei einer späteren direkten wger-Datenübernahme sind die jeweiligen Daten-/Medienlizenzen separat zu prüfen.

## Schritt 2: Neue Plus-Inhalte

Neue Übungs-IDs: `dbsquat`, `dbrdl`, `dblunge`, `dbbridge`, `dbrow`, `dbpress`, `dbcurl`, `dbmarch`. Jede Übung benötigt eine oder zwei Kurzhanteln, ist ohne Plus gesperrt und hat eine eigene Muskelkarte sowie ein eigenes Video. Die App enthält damit 38 Übungen, davon weiterhin 18 kostenlos.

Neue Pläne: `db-full`, `db-lower`, `db-upper`, `bbp-plus`. Alle vier sind Plus-Inhalte. Neue Sammlungen `dumbbells` und `bbp` sowie der Filter `Kurzhanteln` machen sie auffindbar. Der Bereich „Bauch, Beine & Po“ ist für alle Geschlechter geeignet.

## Schritt 3: Animationen

- Für jedes neue Video wurde zuerst ein Startbild mit dem vorhandenen teal-farbenen Trainer erstellt, dann ein 5-Sekunden-Clip mit Kling 3.0 Turbo in 720p.
- Die Clips wurden als eigene Datei je Übung eingebunden, nicht durch dieselbe Animation für verschiedene Bewegungen ersetzt.
- Erste Clips mit unpassender Bewegung oder beschnittenen Hanteln wurden verworfen und neu erzeugt. Die ausgewählten Jobs und Qualitätsnotizen stehen in `Freihantel-Clips.json`.
- Zu Beginn standen 304,5 Higgsfield-Credits zur Verfügung; nach Bild- und Videogenerationen verblieben 216,75. Aufwand: 87,75 Credits. Keine weiteren Generationen sind für diese Version vorgesehen.

## Schritt 4: Prüfung und Build

- `node tests/regression.cjs` prüft u. a. die Anzahl, Plus-Sperren, Sammlungen, Muskelkarten und die Existenz jeder Videodatei.
- `bash build-android.sh` erstellt APK und AAB. `python3 build-preview.py` erstellt die HTML-Vorschau.
- Ergebnis dieser Bearbeitung: 38/38 Regressionen bestanden; Vorschau, APK und AAB erfolgreich gebaut. Der Build konnte erst nach Schreibfreigabe für den Gradle-Cache laufen.
- Die Play-Käufe, Supabase-Anbindung und Bewegungskorrektheit auf einem echten Gerät bleiben ausserhalb dieser lokalen Prüfung.

## Für die nächste Bearbeitung

- Die Anleitung und Beispielpläne von einer qualifizierten Trainerperson fachlich prüfen lassen, besonders Hinge, Ausfallschritt und Schulterdrücken.
- Für echte Progression Gewichte und Wiederholungen je Übung protokollieren; derzeit speichert die App nur absolvierte Trainings und Körpergewicht.
- Vor einem Store-Release `billingTestMode` abschalten, Produkte in Play Console einrichten, Kaufablauf testen und die serverseitige Kaufprüfung ergänzen.
- Bei jeder kommenden Version wieder eine Datei `Aenderungen-fuer-Claude.md` im jeweiligen Versionsordner ablegen: Basisversion, Code-/Medienänderungen, verwendete Generationen und Credits, Prüfergebnisse, offene Punkte.
