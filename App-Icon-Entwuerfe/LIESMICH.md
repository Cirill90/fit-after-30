# App-Icon-Entwürfe (28.09.2026)

Drei Entwürfe für das App-Icon, jeweils in einer hellen und einer dunklen Fassung. Noch nicht in die App eingebaut. Basis ist Version 0.92; der Code ist unverändert.

| Entwurf | Idee | Hell | Dunkel |
|---|---|---|---|
| 1 · Aufwärts | Die Marke „30“ mit Pfeil nach oben rechts, wie das bisherige Logo in der App | Blau, Schrift weiss, Pfeil lime | Nachtblau, Schrift weiss, Pfeil lime |
| 2 · Kurzhantel | Schräg aufsteigende Kurzhantel mit Bewegungsstrichen, passt zu den Kurzhantelübungen in 0.92 | Lime, Hantel dunkelblau und blau | Nachtblau, Hantel hell, blau und lime |
| 3 · Neuer Tag | Läufer vor aufgehender Sonne | Weiss, Sonne lime, Läufer blau | Nachtblau, Sonne blau, Läufer lime |

Die Farben sind die der App: Blau `#2255F5`, Dunkelblau `#16213D` und Lime `#DCFB86`.

## Dateien je Entwurf

- `icon-hell.svg`, `icon-dunkel.svg`: vollständiges Icon als Vektorgrafik. Raster 108 × 108 dp wie ein Android-Adaptive-Icon.
- `icon-*-512.png`: Store-Icon für die Play Console (512 × 512 px, ohne Rundung; Google rundet selbst). Zugeschnitten auf die 72 dp, die das Handy anzeigt. Das Motiv wirkt im Store deshalb gleich gross wie auf dem Startbildschirm.
- `icon-*-1024.png`: grosse Fassung für Präsentation und Web.
- `android/`: Ebenen für das Adaptive Icon, je 432 px (108 dp bei xxxhdpi):
  - `hell-hintergrund` und `hell-vordergrund`
  - `dunkel-hintergrund` und `dunkel-vordergrund`
  - `monochrom` für das eingefärbte Themed Icon ab Android 13

`Vorschau-alle-Entwuerfe.png` zeigt alle Entwürfe auf hellem und dunklem Hintergrund, in runder und Squircle-Maske, als Themed Icon und in 72 und 48 px.

## Nachtrag: Play-Store-Farben Entwurf 2 (28.09.2026)

- Der Inhaber findet Entwurf 2 gut.
- Das bisherige helle Lime ist oben links fast weiss: Kontrast zu Weiss nur 1,1 : 1. Im hellen Play Store verliert das Icon dadurch seinen Rand.
- Neu gibt es `2-Kurzhantel/icon-kraeftig.svg` mit PNGs und `android/kraeftig-*`: sattes Lime `#D8FF4F` → `#9FDC1E`. Die Hantel hat zu diesem Hintergrund einen Kontrast von über 9 : 1. Empfehlung: diese Fassung als Store-Icon und als helles App-Icon verwenden.
- Die Bewegungsstriche und die Hantel wurden leicht nach innen gesetzt, weil die Striche vorher über die sichere Zone hinausragten.
- `Playstore-Vergleich-Entwurf-2.png` zeigt das Icon zwischen Platzhaltern in typischen Fitness-App-Farben, im hellen und im dunklen Store (erzeugt mit `_quellen/playstore.py`).
- Wichtig: Der Play Store zeigt immer nur **ein** Store-Icon, egal ob hell oder dunkel. Die dunkle Fassung gilt nur für den Startbildschirm.

## Erzeugung

- Die Icons sind von Hand als Vektorgrafik gezeichnet. Higgsfield wurde nicht verwendet, es fielen keine Credits an.
- Neu erzeugen mit:
  - `python3 _quellen/icons.py` (braucht `rsvg-convert`)
  - `python3 _quellen/vorschau.py`
- Alle Motive liegen in der sicheren Zone: Kreis mit r = 33 dp um die Mitte.

## Einbau in die App (nach der Auswahl)

1. Die Vordergrund- und Hintergrund-Ebene sowie die monochrome Ebene als Vektor-Drawables übernehmen. Die SVGs lassen sich mit Android Studio unter „Vector Asset“ umwandeln.
2. `res/mipmap-anydpi-v26/ic_launcher.xml` als `<adaptive-icon>` mit `<background>`, `<foreground>` und `<monochrome>` anlegen. `android:icon` im Manifest auf `@mipmap/ic_launcher` setzen; bisher ist es `@drawable/ic_launcher`.
3. **Themed Icon:** Das ist der zuverlässige Weg für den Dunkelmodus. Ab Android 13 färbt das System die monochrome Ebene passend zum Design ein, wenn die Nutzerin oder der Nutzer „Designsymbole“ aktiviert.
4. **Dunkle Fassung:** Die dunkle Fassung zusätzlich in `res/mipmap-night-anydpi-v26/` ablegen. Android kennt kein offizielles Dunkelmodus-App-Icon. Ob der Launcher (z. B. HyperOS) den Night-Ordner beim Umschalten beachtet, muss auf dem Gerät getestet werden.
5. Das 512-px-PNG in der Play Console als Store-Icon hochladen.

## Aufgaben für GPT

Keine. Entwurf 2 ist in Version 0.93 eingebaut (siehe `Version-0.93/AENDERUNGEN.md`).
