# Fit After 30 – Version 0.95

`Fit-After-30-Prototyp.apk` kann auf einem Android-Gerät installiert werden. `Fit-After-30.aab` ist für Google Play.

- Der lokale Prototyp verwendet weiterhin `ch.fitafter30.prototype`. Der Play-Beta-Build verwendet `ch.fitafter30.app` und denselben Signaturschlüssel; Android behandelt beide Paketkennungen als getrennte Apps.
- Der aktuelle Play-Beta-Build hat `versionCode` 78 und `versionName` 0.95. Er wird getrennt vom installierten Prototyp installiert; Prototyp-Daten werden nicht übernommen.
- Die neuesten Änderungen stehen in `AENDERUNGEN-Nachtrag-GPT-Sprachen-und-Preise.md`, `AENDERUNGEN-Nachtrag-Claude-3-Sprachen.md`, `AENDERUNGEN-Nachtrag-GPT-Play-Beta-Vorbereitung.md` und `AENDERUNGEN-Nachtrag-GPT-Plus-Erweiterung.md`; frühere Änderungen stehen in `AENDERUNGEN.md`, `AENDERUNGEN-Nachtrag-Claude.md` und `AENDERUNGEN-Nachtrag-Claude-2.md`. Die Supabase-Einrichtung steht im Quellcode unter `supabase/LIESMICH.md`.
- Die Play-Console-Einrichtung und offenen Beta-Schritte stehen in `ZWISCHENSTAND.md` und `AENDERUNGEN-Nachtrag-GPT-Play-Beta-Vorbereitung.md`.

## Neu in dieser Fassung

- **Vier Sprachen:** Deutsch, Englisch, Französisch und Spanisch. Die App übernimmt die Sprache des Handys; bei anderen Sprachen erscheint Englisch. Umschalten im Profil unter „Sprache“ oder beim ersten Start oben rechts (🌐 DE).
- **Übungsbibliothek:** 52 Übungen insgesamt – 18 kostenlose und 34 Plus-Übungen. Neue Plus-Sammlungen decken Kurzhanteln, Core sowie Bauch/Beine/Po ab.

- **Tagesserie:**
  - Oben neben „✦ PLUS“ stehen eine Flamme und die Anzahl Tage; ein Tippen öffnet die Serienseite.
  - Jeder Tag mit einem abgeschlossenen Training verlängert die Serie und bringt **10 Diamanten**.
- **Serienschutz:** Kostet 20 Diamanten, höchstens 3 auf Vorrat. Er überbrückt verpasste Tage automatisch beim nächsten Öffnen der App.
- **Plus-Hinweis:** Kostenlose Nutzer sehen ab dem 3. App-Start höchstens alle 3 Tage ein Fenster mit Foto und „7 Tage gratis testen“.
- **Plus-Workout per Werbevideo:**
  - Tippt man in der kostenlosen Version bei einem Plus-Workout auf Start, erscheint „Werbung ansehen“ oder „Plus-Vorteile nutzen“.
  - Nach dem Video ist das Workout heute freigeschaltet (höchstens 3 pro Tag).
  - In dieser Fassung laufen Googles **Testvideos**, es gibt keine Einnahmen.

## So testest du die neuen Funktionen

0. **Sprachen:** Profil → „Sprache“ → z. B. „Français“ wählen. Alle Bildschirme, Übungsnamen und Anleitungen wechseln sofort. Oder die Handysprache umstellen und die App neu öffnen.
1. **Serie:** Ein Training abschliessen. Auf dem Abschlussbildschirm steht „1 Tag in Folge · +10 Diamanten“, oben erscheint die Flamme.
2. **Serienschutz:** Nach 2 Trainingstagen hast du 20 Diamanten und kannst auf der Serienseite einen Serienschutz kaufen. Lass einen Tag aus und öffne die App am übernächsten Tag: Die Serie bleibt bestehen.
3. **Plus-Hinweis:** Erscheint ab dem 3. Start der App, danach frühestens nach 3 Tagen wieder.
4. **Werbevideo:** Im Tab „Entdecken“ ein Workout mit „✦ PLUS“ öffnen und auf Start tippen, dann „Werbung ansehen“ wählen. Beim ersten Start kann ein Einwilligungsfenster von Google erscheinen. Nach dem Testvideo startet das Workout.

**Wichtig für Kauf-Tests:** Echte Google-Play-Käufe funktionieren erst nach Einrichtung des Play-Dienstkontos, der Supabase-Secrets, der Produkte und des Test-Tracks (siehe `ZWISCHENSTAND.md`).

**Preise und Währung:** Die App verwendet die von Google Play für das Play-Store-Land des Nutzers gelieferten Preise und Währung. Wenn Play-Daten noch nicht vorliegen, erscheint ein Hinweis auf Google Play statt eines irreführenden festen CHF-Preises.
