# Änderungsnotiz Version 0.95 – Nachtrag Claude 6: Stand Play Console (04.10.2026)

Die App wurde nicht geändert. APK, AAB, ZIP und versionCode 78 bleiben gleich. Diese Notiz hält nur fest, was der Inhaber in der Play Console, in Supabase und auf Google Sites erledigt hat. Sie ergänzt `ZWISCHENSTAND.md` und `AENDERUNGEN-Nachtrag-Claude-4-Datenschutz.md`.

## Vom Inhaber bestätigt (erledigt)

- **Datenschutzerklärung veröffentlicht:** Die Fassung vom 01.10.2026 steht öffentlich auf Google Sites. Die öffentliche URL ist in der Play Console eingetragen.
- **Löschlink:** In der Datensicherheit ist als Web-Link für Löschanfragen die URL der Datenschutzerklärung mit dem Abschnitt „Konto löschen“ eingetragen. Die Löschung in der App (Profil → Konto löschen) ist in 0.95 vorhanden.
- **Supabase:** Die Anmeldung mit Google funktioniert in der App mit dem Paket `ch.fitafter30.app`. Die Redirect-URL `ch.fitafter30.app://auth` ist also erlaubt; der offene Punkt aus den GPT- und Claude-3-Nachträgen ist erledigt.
- **Datensicherheit Diagnosedaten (AdMob):**
  - Erhoben ja, geteilt nein
  - nicht sitzungsspezifisch, erforderlich
  - Zwecke: Analyse, Werbung oder Marketing, Betrugsprävention/Sicherheit

## Weiterhin offen

- **Anmeldung per E-Mail testen** (Bestätigungsmail und „Passwort vergessen“): Ungeprüft ist, ob die Supabase-Site-URL noch auf localhost steht.
- **Datenschutzerklärung ergänzen:** Ein Satz fehlt noch, dass Google über das AdMob-SDK auch technische Diagnose- und Leistungsdaten erhält.
- **Play Console vor dem geschlossenen Test:**
  - App-Inhalte vollständig (Werbung: ja, Werbe-ID: ja, Zielgruppe ab 16/18, Inhaltseinstufung, Gesundheits-Apps)
  - Store-Eintrag mit den Assets aus `Playstore-Assets/de/`
  - Track „Geschlossener Test“ mit Ländern, Testern und Feedback-Kanal
  - AAB (versionCode 78) hochladen und zur Überprüfung senden
- **Versprechen an Beta-Tester (30 Tage Premium):** Ein Weg für die Freischaltung fehlt noch, zum Beispiel ein Aktionscode oder eine manuelle Freischaltung. Echte Käufe sind noch nicht eingerichtet (Dienstkonto, Secrets, Produkte).
