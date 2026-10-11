# Änderungsnotiz Version 0.95 – Sprach- und Preisprüfung (30.09.2026)

Basis: Version 0.95, Mehrsprachigkeitsstand von Claude, versionCode 77. Die Version bleibt 0.95; `versionCode` wurde auf **78** erhöht.

## Geprüft und korrigiert

- EN/FR/ES: `node tests/i18n-keys.cjs --missing -v` meldet für jede Sprache 0 fehlende Einträge und 0 ungenutzte Einträge. Die Platzhalter stimmen mit den deutschen Ausgangstexten überein.
- Korrektur einer Bedeutungsverschiebung bei „Bereit für die nächste Runde?“: Französisch „On passe au prochain tour ?“, Spanisch „¿Vamos con la siguiente ronda?“. Die vorhandenen Versionen hatten fälschlich „nächstes Niveau/level“ bedeutet.
- Preis-Fallback korrigiert: feste CHF-Beträge werden nicht mehr angezeigt, wenn noch keine Preisdaten von Google Play vorliegen. In diesem Zustand steht ein Hinweis, dass der Preis in Google Play angezeigt wird. Der überholte CHF-Monatsvergleich des Jahresabos und seine drei Übersetzungen wurden entfernt.
- Sobald Produktdaten eintreffen, verwendet die App für Monatsabo, Jahresabo und Lifetime die von Google Play formatierten Preise. Das Android-Billing holt die Daten aus den Play-Produktdetails; Google beschreibt diese als lokalisierte Produktinformationen.
- README und Anleitung aktualisiert.

## Geänderte Dateien

- `fit-after-30/web/premium.js`
- `fit-after-30/web/lang-en.js`, `lang-fr.js`, `lang-es.js`
- `fit-after-30/tests/regression.cjs`
- `fit-after-30/README.md`
- `fit-after-30/android/app/build.gradle.kts`
- `Version-0.95/Anleitung.md`

## Verifikation und Auslieferung

- `node tests/i18n-keys.cjs --missing -v`: EN 0, FR 0, ES 0 fehlend; keine ungenutzten Übersetzungen.
- `node tests/regression.cjs`: **57 bestanden, 0 fehlgeschlagen**, einschliesslich Fallback ohne feste CHF-Werte und Anzeige von dynamischen Google-Play-Preisen in Beispielen für alle drei Kaufarten.
- Vorschau neu gebaut. Android-`assembleRelease` und `bundleRelease` erfolgreich. APK-Paketkennung `ch.fitafter30.app`, versionCode 78; APK-Signatur verifiziert; AAB-Signaturprüfung erfolgreich (Upload-Schlüssel selbstsigniert).
- APK, AAB, Vorschau und Quellcode-ZIP in `Version-0.95/` aktualisiert. Das ZIP enthält die Sprachdateien, aber keinen lokalen privaten Signaturschlüssel oder Build-Caches. Die lokale Datei `.build/prototype.keystore` blieb erhalten.

## Hinweise / offene Prüfung

- Google Play bestimmt das für den Nutzer geltende Preisformat anhand der Play-Produktdaten; die Vorschau oder eine App ohne verfügbare Play-Produktdaten kann die tatsächliche Store-Währung nicht simulieren. Ein realer Geräte-/Storefront-Test für DE, CH, FR und ES steht noch aus.
- Übersetzungsabdeckung, Platzhalter und offensichtliche Kandidaten wurden geprüft; dies ersetzt keine vollständige Muttersprachler-Korrektur aller Übungs- und Sicherheitshinweise.
- Die Übungsanleitungen sollten vor öffentlichem Start weiterhin fachlich und sprachlich durch Muttersprachler geprüft werden.
- Der Signaturfingerabdruck des gebauten AAB wurde nicht mit den in der Play Console bestätigten App-Signaturschlüsseln abgeglichen. Der Upload bleibt ausstehend.
- Kein AAB wurde in Google Play hochgeladen; keine Supabase- oder Play-Console-Einstellung wurde geändert.
