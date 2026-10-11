# Änderungsnotiz Version 0.95 – Nachtrag Claude 2 (30.09.2026)

Basis: Version 0.95 mit versionCode 73 (siehe `AENDERUNGEN-Nachtrag-Claude.md`). Die Version bleibt auf Wunsch des Inhabers 0.95; APK, AAB, Vorschau und Quellcode-ZIP wurden überschrieben. Neu ist **versionCode 74**.

## Rückmeldung des Inhabers nach dem Gerätetest

- Der Plus-Hinweis erschien wie vorgesehen beim 3. Start.
- Das X reagierte nicht sofort.
- Trotz männlichem Profil erschien das Foto der Frau.
- Die Google-Anmeldung funktioniert: In Supabase gibt es ein Google-Konto mit angelegtem Profil.

## Ursachen und Korrekturen

1. **X und Knopf im Plus-Hinweis reagierten nicht**
   - **Ursache:** Das Fenster hatte `onclick="event.stopPropagation()"`. Dadurch erreichten Taps innerhalb des Fensters, auch auf das X und „7 Tage gratis testen“, den zentralen Klick-Handler in `app.js` nicht. Geschlossen wurde das Fenster nur durch einen Tap daneben.
   - **Korrektur in `web/engage.js`:** `stopPropagation` und `data-action` am Hintergrund entfernt.
   - **Korrektur in `web/app.js`:** Der Klick-Handler schliesst jetzt auch bei einem Tap auf `.promo-backdrop`, genau wie bei `.sheet-backdrop`.
   - Im Browser geprüft: Ein echter Klick auf das X schliesst sofort, der Knopf öffnet die Plus-Seite.
2. **Falsches Foto**
   - **Ursache:** Das Profil speichert `gender` als `'Mann'`, `'Frau'`, `'Divers'` oder `'Keine Angabe'`; der Code prüfte auf `'männlich'`/`'weiblich'`.
   - **Korrektur in `web/engage.js`:** `promoImage()` wählt jetzt bei `'Mann'` den Mann und bei `'Frau'` die Frau. Bei anderen Angaben wechseln sich beide Fotos weiter ab.
3. **Gleicher Fehler in Supabase**
   - `profiles.gender` erlaubte nur `'weiblich'`, `'männlich'` und `'divers'`; ein späterer Profilabgleich wäre abgelehnt worden.
   - Migration `supabase/migrations/20260930120000_profiles_gender_app_werte.sql`, im Projekt „Fit After 30“ angewendet. Erlaubt sind jetzt `''`, `'Mann'`, `'Frau'`, `'Divers'` und `'Keine Angabe'`.
4. **`tests/regression.cjs`:** Der Test zum Plus-Hinweis prüft jetzt die richtige Bildwahl, dass kein `stopPropagation` mehr vorkommt und das Schliessen über das X und den Hintergrund. Ergebnis: **52 von 52 bestanden**.
5. **`android/app/build.gradle.kts`:** versionCode 74.

## Offen

- Ob das X auf dem Gerät jetzt sofort reagiert, bestätigt der nächste Test des Inhabers.
- Alle offenen Punkte aus `AENDERUNGEN-Nachtrag-Claude.md` und `ZWISCHENSTAND.md` gelten weiter.

## Aufgaben für GPT

Keine neuen.
