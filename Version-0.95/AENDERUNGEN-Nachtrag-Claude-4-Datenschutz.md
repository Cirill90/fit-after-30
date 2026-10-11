# Änderungsnotiz Version 0.95 – Nachtrag Claude 4: Datenschutzerklärung (01.10.2026)

Basis: `Datenschutzerklaerung-Fit-After-30.html` (vom Inhaber erstellt, Stand 1. Oktober 2026).

Die App wurde nicht geändert. APK, AAB, ZIP und versionCode 77 bleiben gleich.

## Geändert: `Datenschutzerklaerung-Fit-After-30.html`

Die Erklärung wurde mit dem tatsächlichen Verhalten der App abgeglichen (Code in `web/`, `AdsBridge.java`, Supabase-Migrationen und `delete-account`).

**Neu oder korrigiert:**
- **Tabelle „Welche Daten wo“**, aufgeteilt in drei Orte:
  - nur Gerät: Verlauf, Serie, Gewichtseinträge
  - Supabase mit Konto: Profil inklusive Zielgewicht und App-Sprache, Kauf-Token, Bestellnummer, Status, Berechtigung
  - AdMob
- **Gesundheitsdaten** (Gewicht, Zielgewicht, Grösse, BMI) als eigener Abschnitt, mit Einwilligung als Rechtsgrundlage und Widerruf.
- **Supabase:**
  - Region Zürich
  - E-Mail-Versand
  - Kaufprüfung auf dem Server und Kaufstatus-Meldungen von Google Play (RTDN)
- **AdMob:**
  - Das SDK wird beim App-Start geladen und lädt ein Video vor.
  - Vorher fragt Google über das Einwilligungsfenster (UMP).
  - Werbung erscheint nur als freiwilliges Belohnungsvideo.
- **Übermittlung ins Ausland:** USA und EU, Data Privacy Framework bzw. Standardvertragsklauseln.
- **Rechtsgrundlagen** nach DSGVO aufgeschlüsselt.
- **Kontolöschung** (Anker `#konto-loeschen`):
  - in der App (Profil → Konto löschen)
  - ohne App per E-Mail, innerhalb von 30 Tagen
  - Hinweis, dass ein Abo dadurch nicht gekündigt wird
  - Der Abschnitt kann in der Play Console als Web-Link für Löschanfragen dienen.
- **Lokale Daten:** über „Lokale Daten zurücksetzen“ oder durch Deinstallation entfernen.
- **Weitere Ergänzungen:**
  - Mindestalter 16 Jahre, sonst mit Zustimmung der Eltern
  - EDÖB als Aufsichtsbehörde
  - Hinweis „keine Analyse- oder Tracking-Werkzeuge“
- Schweizer Schreibweise (ss statt ß).

## Offen

- **Veröffentlichung:** Die Erklärung muss unter einer öffentlichen URL stehen. Diese URL kommt in die Play Console, als Datenschutz-Link und als Löschlink mit `#konto-loeschen`.
- **Verlinkung in der App:** Die App verlinkt die Erklärung noch nicht. Vorgesehen sind Profil → „Über diesen Prototyp“ und die Registrierungsseite, sobald die URL feststeht.
- **Einwilligung für Gesundheitsdaten:** Die App zeigt beim Eintragen von Zielgewicht oder Grösse noch keinen eigenen Hinweis dazu. Empfohlen ist ein kurzer Satz im Profilformular.
- **Übersetzungen:** Die Erklärung gibt es nur auf Deutsch. Für Englisch, Französisch und Spanisch braucht es Übersetzungen.
- **EU-Vertreter:** Ob ein EU-Vertreter nach Art. 27 DSGVO nötig ist, klärt der Inhaber.
- **Rechtliche Prüfung:** Die Erklärung ist keine Rechtsberatung. Eine fachliche Prüfung wird empfohlen.

## Aufgaben für GPT

- [ ] **Data-Safety-Angaben angleichen**
  - Ziel: Die Angaben in der Play Console stimmen mit der Tabelle in Ziffer 3 überein.
  - Inhalt:
    - E-Mail, Name, Gesundheit/Fitness (Zielgewicht), Käufe, Geräte- und Werbe-ID (AdMob)
    - Verschlüsselung bei der Übertragung
    - Löschung möglich
  - Dateien: Play Console
  - Abnahme: kein Widerspruch zwischen der Erklärung und den Data-Safety-Angaben
