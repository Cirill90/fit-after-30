# Prüfbericht Version 0.95

Stand: 29.09.2026. Basis: 0.94.

- Android-Build (`assembleRelease`, `bundleRelease`) erfolgreich. APK-Paket `ch.fitafter30.prototype`, versionCode 72, versionName 0.95. Signatur gültig.
- Der APK enthält `billingTestMode:false`.
- 45 von 45 vorhandenen Regressionstests bestanden.
- Supabase: `delete-account` und `verify-play-purchase` neu veröffentlicht. Beide Live-Endpunkte beantworten CORS-Preflights aus `https://appassets.androidplatform.net` mit HTTP 204 und passenden Headern. Ohne Anmeldung liefern sie 401.
- Die drei Migrationen und fünf Tabellen sind im Dashboard vorhanden; RLS ist auf allen fünf Tabellen aktiviert. Google und E-Mail sind aktiv, Android-Redirect ist eingetragen.

Nicht geprüft: Lauf auf Android-Gerät, Google-Login-Rückkehr, echte Play-Zahlung, Dienstkonto/RTDN (Secrets fehlen), Authentifizierung mit zwei Nutzern und Konto-Löschung nach Login.

## Nachtrag 30.09.2026 (Claude, versionCode 73)

- 52 von 52 Regressionstests bestanden (7 neue für Serie, Diamanten, Serienschutz, Plus-Hinweis und Werbe-Freischaltung).
- Android-Build mit AdMob 25.5.0 und UMP 4.0.0 erfolgreich, Signatur unverändert (SHA-256 4f6ad98f…), `versionCode` 73, `versionName` 0.95.
- Browser-Vorschau (375 px) geprüft: Serien-Knopf, Serienseite, Plus-Hinweis (Mann/Frau), Freischalt-Fenster und Serienkarte nach dem Training; keine Konsolenfehler.
- Nicht geprüft: Werbevideo und Einwilligungsfenster auf einem Gerät.

Siehe `../Version-0.95/AENDERUNGEN.md` (GPT) und `../Version-0.95/AENDERUNGEN-Nachtrag-Claude.md` für Änderungen und offene Aufgaben.
