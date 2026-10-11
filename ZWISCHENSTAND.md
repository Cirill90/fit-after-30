# Zwischenstand – 30.09.2026

## Aktuelle Basis
Die neueste ausgelieferte Version ist **0.95**. Heute wurde kein App-Code verändert und kein neuer Build erstellt. Basis für weitere Entwicklung: `fit-after-30/`, siehe `Version-0.95/AENDERUNGEN.md`. Dateien im Projektstamm sind teilweise ältere Ausgaben.

## Play Console – heute direkt geprüft
- Entwicklerkonto Fit After 30, ID `4820011150628532073`; persönliche Identität wurde laut zuvor geprüfter Benachrichtigung am 30.09. bestätigt. Geräteprüfung und Telefonnummer sind abgeschlossen.
- Permanente Paketkennung vom Inhaber bestätigt: **ch.fitafter30.app**.
- Android-Entwickler-Verifizierung: Paket **Registriert**, drei Signaturschlüssel **Bestätigt**. Herkunft und Abgleich dieser Schlüssel mit dem lokalen Build noch nicht geprüft.
- App-Übersicht zeigt trotzdem **„Du hast noch keine Apps erstellt“**. Der eigentliche Play-Store-App-Eintrag fehlt. Kein Upload, keine Veröffentlichung.
- Die Seite „Identität“ übernimmt Name/Anschrift aus dem Entwicklerkonto; aktuell keine neue Dokumenteneinreichung verlangt.
- App-Erstellung und Browser hatten wiederholt Fehler, u. a. `5ED33681`; Ursache ungeklärt.
- Formularangaben: Fit After 30 / ch.fitafter30.app / Deutsch de-DE / App / Kostenlos. Kostenloser Download erlaubt spätere Premium-Käufe.

## Technischer Stand aus der letzten Einrichtung
- APK/AAB 0.95: noch `ch.fitafter30.prototype`, versionCode 72. Build mit permanenter Kennung fehlt.
- WebViewAssetLoader/HTTPS-Origin, Billing-Testmodus aus, serverseitige Abo-Berechtigung und CORS für Kaufprüfung/Kontolöschung sind in 0.95 vorbereitet. Damals 45/45 Tests bestanden; heute keine neuen Tests durchgeführt.
- Supabase-App-Projekt `lhaiwldmhzkkhowherym` (Zürich). Fraghelfi Live nicht bearbeiten.
- Fehlende Secrets: GOOGLE_PLAY_SERVICE_ACCOUNT und RTDN_SECRET. PLAY_PACKAGE_NAME-Fallback noch ch.fitafter30.prototype. Auth-Redirects bei Umstellung ebenfalls abgleichen.
- Site URL noch localhost; externe Kontolöschungsseite fehlt; Profil/Verlauf/Gewicht noch nicht vollständig synchronisiert. Heute Supabase-Konfiguration nicht verändert oder erneut vollständig geprüft.
- Cloud-Projekt fit-after-30, Nr. 409253806136: Android Publisher API aktiviert.
- **Dienstkonto nicht erstellt: Inhaber sagte „Nein, noch warten“.** Vor Erstellung/Rechtevergabe erneut abstimmen. Keine geheimen Schlüssel im Chat oder Versionsordner speichern.
- Gerätetest für Anmeldung, Rücksprung, Kontolöschung und echte Käufe einschließlich Verlängerung/Rückerstattung fehlt.

## Fortsetzung / Aufgaben für Claude oder Codex
Der Inhaber möchte zuerst weitere App-Funktionen entwickeln und Store-/Kaufeinrichtung später fortsetzen.

- [ ] Nächste gewünschte Weiterentwicklung festlegen, auf 0.95 aufbauen; neue Version mit AENDERUNGEN.md und konsistentem Arbeitsordner/Quellcode-ZIP ausliefern.
- [ ] App-Übersicht nochmals prüfen und echten App-Eintrag erstellen. Abnahme: App in Übersicht sichtbar. Erklärungen/Vertragszustimmungen durch Inhaber bestätigen lassen.
- [ ] Neuen Build mit ch.fitafter30.app erstellen; App-ID, Deep-Links, Supabase-Redirects und Backend-Paketkennung abgleichen. `.build/prototype.keystore` erhalten; Fingerabdrücke abgleichen.
- [ ] AAB für internen Test hochladen; keine öffentliche Veröffentlichung ohne Auftrag.
- [ ] Nach erneuter Freigabe Dienstkonto mit minimalen Play-Rechten, Supabase-Secrets und RTDN/PubSub einrichten.
- [ ] Play-Produkte/Preise mit App-Produkt-IDs abgleichen, Lizenztester und echte Kaufprüfung einrichten. Abnahme: Testkauf erzeugt serverseitige Berechtigung.
- [ ] Login, Rücksprung, Löschung und Synchronisierung auf Android prüfen.

## Diese Ablage
Nur Dokumentation ergänzt: ZWISCHENSTAND.md im Projektstamm und in Version-0.95. Keine Änderungen an APK, AAB oder Quellcode. Bestehende AENDERUNGEN.md enthält den ursprünglichen Auslieferungsstand; diese Notiz ergänzt die späteren Einrichtungsschritte.
