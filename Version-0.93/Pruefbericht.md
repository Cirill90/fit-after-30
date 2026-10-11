# Prüfbericht Version 0.93

- 39 automatisierte Regressionen bestanden (`node tests/regression.cjs`). Neu ist ein Test für das Adaptive Icon. Er prüft:
  - den Verweis im Manifest
  - die Hintergrund-, Vordergrund- und monochrome Ebene
  - dass sich die helle und die dunkle Fassung unterscheiden
  - dass die monochrome Ebene einfarbig ist
  - die Farben für den Startbildschirm
- Android-Vektorgrafiken gegen den Entwurf geprüft: Die XML-Dateien wurden nach Android-Transformationsregeln zurück in SVG übersetzt und pixelweise verglichen. Hell und dunkel: 0 abweichende Pixel bei 432 × 432 px.
- APK und AAB mit Gradle gebaut, Signatur geprüft. Gleicher Schlüssel wie 0.92 (SHA-256 4f6ad98f…), `versionCode` 70, `versionName` 0.93.
- `aapt2 dump`:
  - `mipmap/ic_launcher` (anydpi) ist als App-Icon eingetragen.
  - `ic_launcher_background` und `ic_launcher_foreground` gibt es als Standard- und als Night-Fassung.
  - `splash_icon_background` ist `#C4EE3A`, im dunklen Modus `#0E1530`.
- Browser-Vorschau neu gebaut. Die Weboberfläche ist bis auf die Versionsnummer unverändert.
- Nicht getestet: echtes Gerät. Das gilt besonders für die Frage, ob der HyperOS-Launcher beim Umschalten auf den dunklen Modus die Night-Fassung zeigt, und für die Darstellung als Themed Icon. Play-Käufe und Supabase wurden wie bisher nicht getestet.
