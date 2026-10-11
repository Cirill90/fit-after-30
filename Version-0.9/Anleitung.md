# Fit After 30 – Version 0.9

## Installation

Installiere `Fit-After-30-Prototyp.apk` als Update auf Android 8 oder neuer. Die App-ID `ch.fitafter30.prototype` und der Signaturschlüssel bleiben gleich; `versionCode` ist 67. Die bestehende App nicht deinstallieren, wenn lokale Trainingsdaten erhalten bleiben sollen.

`Fit-After-30-Vorschau.html` ist eine eigenständige Browser-Vorschau. In der Vorschau sind Videos eingebettet; die Datei ist entsprechend gross.

## Änderungen

- Alle 30 Übungen haben einen zugeordneten Higgsfield-Videoclip im Stil des Trainers aus Version 0.62. Hinzu kommt die Erholungspause.
- Die kleinen 3D-Bildfolgen aus Version 0.8 sind aus dem ausgelieferten Webpaket entfernt.
- Die Knie-Liegestütze und normalen Liegestütze haben getrennte Videos. Die normale Variante zeigt eine vollständige Abwärts- und Aufwärtsbewegung.
- „Schulterkreisen“ heisst nun „Schulterheben“, weil die geprüfte Animation ein kontrolliertes Heben und Senken zeigt.
- Die grosse Karte auf der Startseite bleibt ohne überlagerte Trainerfigur, sodass Text und Schaltfläche lesbar sind.
- Die Animationsübersicht enthält für jede Übung eine Schaltfläche „Animation ansehen“.
- Die Muskelansicht aus Version 0.8 bleibt für alle 30 Übungen erhalten.

## Nutzung und Grenzen

Öffne unter „Entdecken“ einen Plan und tippe auf eine Übung. Die Register „Bewegung“ und „Muskeln“ zeigen Video und schematische Muskelgruppen. Beim Training läuft jeweils nur die aktuelle Übung; Videos sind stumm und wiederholen sich. Unter „Profil“ kann die Bewegung reduziert werden.

Die Bewegungen und Trainingspläne sind Prototyp-Inhalte und noch nicht sportfachlich geprüft. Die Muskelkarte zeigt Gruppen, keine einzelnen Muskelfasern oder gemessene Aktivierung. Konto, Abonnements und Health Connect sind weiterhin nicht produktiv angebunden.

## Quellcode

`web/app.js` enthält die Übungen und Pläne, `web/motion-art.js` die Videozuordnung, `web/muscles.js` die Muskelansicht. `web/assets/motion/` enthält die lokalen MP4- und JPG-Dateien. Mit `python3 build-preview.py` entsteht die Browser-Vorschau; `bash build-android.sh` benötigt das Android SDK und den vorhandenen Prototyp-Signaturschlüssel.
