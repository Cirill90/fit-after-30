# Prüfbericht – Version 0.61

## Grundlage

Die Anwendung wurde aus Version 0.5 kopiert. Version 0.6 wurde nicht als Ausgangscode verwendet. Die App-ID `ch.fitafter30.prototype` und der bisherige Android-Signaturschlüssel werden weiterverwendet.

## Bewegungen

Alle 13 in der App referenzierten Bewegungen besitzen eine lokale MP4 und ein Standbild: 11 Übungen, neutraler Stand und Pause. Die ausgewählten Clips wurden aus einer Higgsfield-Figur mit türkisem Tanktop und dunkelgrauen Shorts erstellt. Die Pausenaufnahme beginnt erst nach dem Hinsetzen; der Sitzball bleibt im verwendeten Abschnitt ruhig. Die Videoclips wurden für wiederholte Wiedergabe vorwärts und rückwärts geschnitten und stumm als H.264 kodiert.

Die generierte Bewegung für Armkreisen war nicht eindeutig kreisförmig. Sie wird daher als „Arme lockern“ bezeichnet. Der generierte Unterarmstütz zeigte einen Stütz auf den Händen; die App benennt die Übung entsprechend „Hoher Stütz“. Einige generierte Bewegungen zeigen Hände oder Füsse nahe am Bildrand; für die betroffenen Übungen wurden breitere Ersatzaufnahmen ausgewählt. Die Bewegungen sind Prototypmaterial und keine fachlich geprüften Trainingsanleitungen.

## Technische Prüfung

- 28 bestehende Logikprüfungen bestanden: Profilübernahme, Trainingszähler, Pausen, Verlauf, eigene Workouts, Suche, Favoriten und Premium-Demo.
- JavaScript-Syntax und lokale Referenzen geprüft.
- Alle Videos mit ffprobe auf Videospur, Codec, Dauer und Tonfreiheit geprüft; zu jedem Video liegt ein Standbild vor.
- APK aus dem aktuellen Arbeitsordner gebaut; Signatur geprüft. VersionCode 61, VersionName 0.61.0.
- APK-Medien sind unkomprimiert gespeichert, damit die Android WebView daraus lesen kann.
- Signatur-Fingerabdruck mit der bisherigen Version verglichen.

Kein Android-Gerät war für einen echten Installations- und Wiedergabetest angeschlossen. Die interaktive Browseransicht konnte in dieser Umgebung nicht ausgeführt werden. Die Übungsbewegungen wurden anhand mehrerer Videoframes visuell kontrolliert; ihre körperliche Eignung wurde nicht fachlich geprüft.
