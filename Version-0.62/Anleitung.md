# Fit After 30 – Version 0.62

Diese Version baut auf Version 0.5 auf. Die Figuren und Bewegungen wurden mit einer der zwei im verbundenen Higgsfield-Konto erzeugten Vorlagen angefertigt. Die Figur trägt ein türkises Tanktop, dunkelgraue Shorts und weisse Schuhe.

## Installieren

`Fit-After-30-Prototyp.apk` auf dem Android-Gerät öffnen und als Update installieren. Die App-ID und der Signaturschlüssel bleiben gleich. Nicht vorher deinstallieren, wenn lokale Profildaten und Trainingsverlauf erhalten bleiben sollen. Android 8 oder neuer mit aktueller Android System WebView.

## Muskelansichten

In jeder Übung gibt es zwei Ansichten: „Bewegung“ und „Muskeln“. Die Muskelansicht zeigt Vorder- und Rückseite mit farblich markierten Hauptbereichen und unterstützenden Gruppen. Sie ist eine schematische Orientierung, keine Messung einzelner Muskelfasern. Auch die Übungsinformation während eines laufenden Trainings bietet diese Ansicht.

## Animationen

Alle 11 Übungen sowie der Pausenbildschirm verwenden lokale Videoclips. Die Liegestütze zeigen nun ein deutliches Absenken und Hochdrücken. „Hoher Stütz (halten)“ bleibt eine eigene Halteübung. Seitliches Armheben und Beinheben ergänzen Version 0.5. In Profil → Übungsanimationen sind alle Übungen erreichbar. Übungsdetails und die laufende Trainingseinheit spielen Videos ab. Listen zeigen Standbilder, damit nur das aktive Video geladen wird. Die App benötigt für die Wiedergabe keine Internetverbindung.

Die Übungsvideos werden bei pausierter Trainingseinheit, im Hintergrund und bei ausgeschalteten Animationen angehalten. Der Trainingszähler läuft unabhängig von der Länge der Videowiederholung.

Die Videos sind illustrative Beispiele und noch nicht fachlich geprüfte Trainingsanweisungen. Der Sitzball in der Pausenansicht bleibt in der fertig ausgewählten Aufnahme stabil.

## Entdecken und Premium

Die Sammlungen, Filter, Merkliste und Premium-Demo aus Version 0.5 wurden übernommen. Die Preisangaben sind weiterhin nur Vorschläge. Die Demo löst keine Zahlung und kein echtes Abo aus.

## Dateien

- `Web-Vorschau.zip`: entpacken und `index.html` im Ordner öffnen. Die Videodateien müssen daneben liegen.
- `Fit-After-30-Quellcode.zip`: App-Code ohne Signaturschlüssel.
- `Higgsfield-Referenz.png`: gewählte Ausgangsfigur.
- `Design-Vorschau.png` und `Liegestuetz-Ablauf.jpg`: Ansichten der beiden Korrekturen.
- `Pruefbericht.md`: ausgeführte Prüfungen und verbleibende Grenzen.
- `Signatur/prototype.keystore`: lokaler Prototyp-Schlüssel für spätere APK-Updates. Nicht öffentlich weitergeben. Zum Neubau in `.build/prototype.keystore` ablegen.

Der Quellcode enthält keinen Signaturschlüssel. Die separat abgelegte Schlüsseldatei gehört zur bestehenden App-Installation; ohne sie lassen sich spätere APKs nicht als Update installieren.
