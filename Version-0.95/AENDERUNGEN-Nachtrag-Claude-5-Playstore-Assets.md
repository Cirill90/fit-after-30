# Änderungsnotiz Version 0.95 – Nachtrag Claude 5: Play-Store-Assets (01.10.2026)

Basis: 0.95, versionCode 77. App und Quellcode wurden nicht verändert.

## Neu

- **Ordner `Playstore-Assets/`:**
  - Store-Icon 512 × 512 px
  - Alternative in Dunkelblau
  - Vorstellungsgrafik 1024 × 500 px
  - 6 Screenshots 1080 × 1920 px
  - `PLAYSTORE-ASSETS.md` mit Grössen, Formaten und Zweck jeder Datei
- **`Fit-After-30-Playstore-Assets.zip`** mit demselben Inhalt.
- **Herkunft:**
  - Die Screenshots zeigen die echte App mit Beispieldaten. Aufgenommen wurde mit Firefox headless aus einer Kopie im Arbeitsverzeichnis von Claude.
  - Die Vorstellungsgrafik nutzt den freigestellten Clip-Poster `dbsquat.jpg`.

## Gefundener Fehler (nicht behoben, App sollte unverändert bleiben)

- In `web/style.css` greift die Knopfklasse `.primary` auch auf `<i class="primary">` in der Muskel-Legende und auf `.muscle-chip.primary`.
- Dadurch zeigt das Übungsfenster unter „Muskeln“ grosse blaue Ovale und breite Balken statt kleiner Punkte und Chips.
- In den Screenshots ist die vorgesehene Darstellung zu sehen.

## Aufgaben für GPT

- [ ] **Muskel-Legende und Muskel-Chips reparieren**
  - Ziel: Die Legendenpunkte (9 px) und die Chips der Muskelgruppen erscheinen klein, wie vorgesehen. Möglicher Weg: Die Klassen auf `is-primary` und `is-secondary` umbenennen oder den `.primary`-Knopfstil auf `button.primary` bzw. `a.primary` beschränken.
  - Dateien: `web/muscles.js`, `web/style.css`
  - Abnahme: Das Übungsfenster sieht aus wie `Playstore-Assets/playstore-screenshot-03-exercise-details.png`; die Regressionstests sind grün.
- [ ] **Assets in der Play Console hochladen**
  - Ziel: Store-Icon, Vorstellungsgrafik und Screenshots im deutschen Store-Eintrag hinterlegen.
  - Dateien: `Playstore-Assets/`
  - Abnahme: Die Play Console zeigt keine Warnungen zu den Grafiken.

## Erweiterung (01.10.2026, gleicher Tag)

Wunsch des Inhabers:
- ein Screenshot, der die Animation zeigt
- alle Sprachen der App

Umgesetzt:
- **Neue Screenshots:**
  - `07-exercise-animation`: Übungsfenster, Tab Bewegung, Bild mitten aus der Liegestütz-Bewegung
  - `08-animations`: Seite „Übungsanimationen“ mit grosser Animation
- **Neue Ordnerstruktur:** `Playstore-Assets/de|en|fr|es/` mit Vorstellungsgrafik (übersetzter Claim) und 8 Screenshots je Sprache. Die Icons liegen im Hauptordner.
- Die früheren deutschen Dateien im Hauptordner wurden nach `de/` verschoben.
- ZIP und `PLAYSTORE-ASSETS.md` sind aktualisiert.

Hinweis für den Upload: Die Assets gehören in die übersetzten Store-Einträge der Play Console (EN, FR, ES); die Texte der Store-Einträge fehlen noch.
