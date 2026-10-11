# Fit After 30 – Version 0.4

## Android-App aktualisieren

1. `Fit-After-30-Prototyp.apk` auf dein Android-Gerät übertragen und öffnen.
2. **Aktualisieren** wählen. Die APK hat dieselbe App-ID und denselben Signaturschlüssel wie deine Version 0.3. Eine Deinstallation ist nicht erforderlich; lokale Daten bleiben bei einer normalen Aktualisierung erhalten.
3. Wenn Android nachfragt, die Installation für deine Dateien-App erlauben. Diese Freigabe kannst du danach wieder ausschalten.

Android 8 oder neuer mit aktueller Android System WebView. Die zusätzliche `.idsig` ist eine Signaturdatei; zum normalen Installieren reicht die APK.

## Neu: ruhigere, modernere Trainerfiguren

- Schlankere Silhouetten mit T-Shirt, Trainingshose und Sportschuhen.
- Petrol, dunkles Blau und zurückhaltende Studio-Flächen statt roter Muskelschraffur.
- Ruhige Trainingslisten. Bewegung nur im Workout und in der Übungsanleitung.
- Der Gymnastikball bleibt in Form und Position stabil. Das Wippen wurde entfernt; die langsame Bewegung mit der Kaffeetasse bleibt erhalten.
- Animation hält bei Pause an und setzt an derselben Stelle fort. Der Modus für reduzierte Bewegung wird berücksichtigt.

## Fehlerkorrekturen

- Ungültige Zahlen im Profil werden mit einer Meldung abgewiesen.
- Fehlerhafte gespeicherte Einträge können den Start oder Fortschrittsbereich nicht mehr unmittelbar zum Absturz bringen; gültige Einträge bleiben erhalten.
- Wiederholte Übungen und ihre Reihenfolge bleiben beim Bearbeiten eines Trainings bestehen.
- Eine kurzzeitig auf null gesetzte Übungsdauer verliert ihre Auswahl nicht mehr.
- Suchtext aus „Entdecken“ filtert nicht mehr unbemerkt die Trainingsübersicht.
- Eine lange Unterbrechung des Timers wird nicht als aktive Trainingszeit gezählt. Zeitmessung verwendet eine monotone Uhr.
- Bei Pause sind Weiter- und Zurück-Aktionen gesperrt. Im Pausenbild steht die nächste Übung.
- Fehlgeschlagenes Speichern wird nicht mehr als erfolgreich gespeichertes Training ausgegeben.
- Passwort-Zurücksetzen hat nun ein eigenes Formular für das neue Passwort. Die Kontofunktion benötigt weiterhin eine eigene Konfiguration.

## Ausprobieren im Browser

`Fit-After-30-Vorschau.html` herunterladen und lokal öffnen. Die Datei enthält alle benötigten Bestandteile. Browser und Android-App haben getrennte lokale Speicher.

## Was enthalten ist

Trainingsübersicht, Wochenziel, Übungsbibliothek, Timer und Pausen, eigene Workouts, Verlauf, Gewicht und Profil. Das Training funktioniert offline. Die Beispielpläne sind noch nicht fachlich geprüft, die Figuren dienen zur Orientierung. Individuelle Trainingsplanung, Health Connect, Zahlungen und die Synchronisation von Verlauf/Gewicht sind nicht enthalten.

## Konto-Konfiguration

`web/config.js` enthält leere Felder für `supabaseUrl` und `supabaseAnonKey`. Ohne Konfiguration läuft die App lokal. Für Konten ein eigenes Supabase-Projekt mit E-Mail- bzw. Google-Anmeldung konfigurieren. Als Android-Rücksprungadresse `ch.fitafter30.prototype://auth` freigeben; bei Google die vom Supabase-Projekt angegebene OAuth-Callback-Adresse verwenden. Danach APK neu bauen. Google öffnet den externen Browser. E-Mail und Profil werden bei konfiguriertem Konto an Supabase übertragen; Verlauf und Gewichtsprotokoll bleiben lokal.

Die Anmeldung, Wiederherstellung und Profilsicherung sind in dieser Revision nicht gegen einen echten Supabase-Dienst geprüft worden.

## Prüfstatus

25 automatisierte Logik- und Animationsprüfungen bestanden. Darunter Start der Hauptansichten, Migration gespeicherter Daten, Timer/Unterbrechungen, einmalige Speicherung, Trainingsbearbeitung, SVG-Geometrie und eine über den Animationszyklus unveränderte Ballform. Details im `Pruefbericht.md`.

Android-Paket erfolgreich gebaut und Signatur kontrolliert. Derselbe Zertifikatsfingerabdruck wie Version 0.3. Einzelbilder der neuen Figuren wurden visuell geprüft.

Kein vollständiger Durchlauf auf einem echten Android-Gerät. Die interaktive Browserprüfung bleibt wegen der zuvor gemeldeten Sicherheitsblockade offen. Die automatisierten Prüfungen arbeiten mit simulierten DOM- und Speicherobjekten; sie prüfen keine echte Touch-Bedienung oder WebView-Darstellung.

## Quellcode und Build

- `web/`: Oberfläche, App-Logik, Trainerfiguren und optionale Kontofunktionen.
- `android/`: Android-WebView und Ressourcen.
- `tests/regression.cjs`: Prüfungen mit Node.js, ohne zusätzliche Pakete.
- `build-preview.py`: erzeugt eine eigenständige HTML-Vorschau.
- `build-android.sh`: erzeugt die APK unter `../outputs/android/`.

Prüfen: `node tests/regression.cjs`.

Bauen: Java/JDK, Python 3 und Android SDK mit Build Tools 36.0.0 und Plattform android-36 bereitstellen; SDK-Pfad in `ANDROID_SDK_ROOT` setzen, dann `bash build-android.sh` und `python3 build-preview.py` ausführen.

Der bestehende Entwicklungsschlüssel bleibt lokal unter `.build/prototype.keystore`. Er ist nicht im Quellcode-ZIP enthalten. Für weitere Updates denselben Schlüssel verwenden. Dies ist weiterhin eine Prototyp-Version ohne Play-Store-Veröffentlichung.
