# Prüfbericht Version 0.92

- 38 automatisierte Regressionen bestanden (`node tests/regression.cjs`). Darunter: 38 Übungseinträge, 24 Pläne, Plus-Sperren, Kurzhantel-Auffindbarkeit, Muskelkarten sowie vorhandene Videos und Poster für jede Übung.
- Acht neue 5-Sekunden-Clips als Kontaktbögen aus fünf Zeitpunkten visuell geprüft. Zwei Bewegungsfehler beim ersten Versuch verworfen; beim Schulterdrücken wurde zusätzlich ein zweiter Versuch mit zu kleinem Bewegungsumfang verworfen. Die gewählten und verworfenen Higgsfield-Jobs stehen in `Freihantel-Clips.json`.
- Eigenständige HTML-Vorschau mit eingebetteten Medien gebaut (`python3 build-preview.py`).
- Release-APK und AAB mit Gradle erstellt (`bash build-android.sh`); APK-Signaturprüfung im Build erfolgreich. `versionCode` 69, `versionName` 0.92.
- Keine Ausführung auf einem echten Android-Gerät. Die visuellen Bewegungen wurden nicht von einer qualifizierten Trainerperson geprüft. Echte Play-Käufe und Supabase-Anbindung wurden nicht getestet; die bestehende Billing-Demo bleibt aktiv.
