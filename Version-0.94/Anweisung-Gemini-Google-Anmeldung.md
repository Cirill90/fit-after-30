Hilf mir bitte Schritt für Schritt, die Google-Anmeldung für meine Android-App „Fit After 30“ einzurichten. Die Anmeldung läuft über Supabase Auth. Arbeite in der Google Cloud Console und danach im Supabase-Dashboard. Führe mich durch jeden Schritt, warte nach jedem Abschnitt auf meine Bestätigung und sag mir genau, was ich anklicken und eintragen soll.

## Feste Werte (genau so verwenden)

- App-Name: `Fit After 30`
- Supabase-Projekt-Ref: `lhaiwldmhzkkhowherym`
- Supabase-Callback-URL (autorisierte Weiterleitungs-URI): `https://lhaiwldmhzkkhowherym.supabase.co/auth/v1/callback`
- Rücksprung-Adresse der App (Redirect URL in Supabase): `ch.fitafter30.prototype://auth`
- Mein Google-Konto (Support-E-Mail, Testnutzer): die Gmail-Adresse, mit der ich angemeldet bin

## Wichtige Regeln

- Lege einen OAuth-Client vom Typ **„Webanwendung“** an, **nicht** „Android“. Den Austausch mit Google macht der Supabase-Server; die App öffnet dafür nur den Browser.
- Nur die Standardbereiche `openid`, `email` und `profile` verwenden. Keine weiteren Bereiche hinzufügen, sonst verlangt Google eine Überprüfung.
- Die App bleibt im Veröffentlichungsstatus **„Testen“**. Nicht auf „In Produktion“ umstellen.
- Kein Rechnungskonto anlegen und nichts Kostenpflichtiges aktivieren; das ist für die Anmeldung nicht nötig.
- Keine bestehenden anderen Projekte oder Clients verändern oder löschen.
- Den Clientschlüssel nicht in den Chat schreiben. Sag mir nur, wo ich ihn kopiere. Ich füge ihn selbst in Supabase ein.

## Teil 1: Google Cloud Console (https://console.cloud.google.com)

1. **Projekt anlegen:** oben in der Projektauswahl „Neues Projekt“, Name `Fit After 30`, erstellen und danach auswählen. Prüfe, dass oben wirklich „Fit After 30“ ausgewählt ist.
2. **Google Auth Platform öffnen:** Menü → „APIs & Dienste“ → „OAuth-Zustimmungsbildschirm“ bzw. „Google Auth Platform“. Falls „Jetzt starten“ erscheint, den Assistenten starten.
3. **Branding / App-Informationen:**
   - App-Name: `Fit After 30`
   - Support-E-Mail für Nutzer: meine Gmail-Adresse
   - Kontaktdaten des Entwicklers: meine Gmail-Adresse
   - App-Logo, Startseite und Datenschutzerklärung jetzt leer lassen, sie sind im Teststatus nicht nötig.
4. **Zielgruppe:** „Extern“ wählen. Status: „Testen“.
5. **Testnutzer:** unter „Zielgruppe“ → „Testnutzer“ → „Nutzer hinzufügen“ meine Gmail-Adresse eintragen und speichern. Nur Testnutzer können sich anmelden, solange die App im Teststatus ist.
6. **Datenzugriff / Bereiche:** nichts hinzufügen. `openid`, `email` und `profile` sind Standard.
7. **OAuth-Client anlegen:** „Clients“ → „Client erstellen“:
   - Anwendungstyp: **Webanwendung**
   - Name: `Supabase Fit After 30`
   - Autorisierte JavaScript-Quellen: leer lassen
   - Autorisierte Weiterleitungs-URIs → „URI hinzufügen“: `https://lhaiwldmhzkkhowherym.supabase.co/auth/v1/callback`. Genau so, ohne Leerzeichen und ohne Schrägstrich am Ende.
   - „Erstellen“
8. **Client-ID und Clientschlüssel sichern:** Google zeigt beides nach dem Erstellen an. Der Schlüssel ist später unter Umständen nicht mehr sichtbar. Sag mir, dass ich ihn sofort kopieren oder die JSON-Datei herunterladen soll.
   - Die Client-ID endet auf `.apps.googleusercontent.com`.
   - Der Clientschlüssel beginnt meist mit `GOCSPX-`.

## Teil 2: Supabase-Dashboard (https://supabase.com/dashboard/project/lhaiwldmhzkkhowherym)

9. **Google-Provider aktivieren:** „Authentication“ → „Sign In / Providers“ → „Google“:
   - „Enable Sign in with Google“ einschalten.
   - „Client IDs“: die Client-ID aus Schritt 8.
   - „Client Secret (for OAuth)“: den Clientschlüssel aus Schritt 8. Den füge ich selbst ein.
   - „Skip nonce checks“ aus lassen.
   - Prüfen, dass die dort angezeigte „Callback URL“ genau `https://lhaiwldmhzkkhowherym.supabase.co/auth/v1/callback` ist. Sonst die URI in Google Cloud angleichen.
   - „Save“.
10. **Rücksprung in die App erlauben:** „Authentication“ → „URL Configuration“ → „Redirect URLs“ → „Add URL“: `ch.fitafter30.prototype://auth` → speichern. Die „Site URL“ nicht ändern.

## Teil 3: Kontrolle

11. Fasse am Ende zusammen, ob diese Punkte erledigt sind:
    - [ ] Projekt „Fit After 30“ existiert und war beim Einrichten ausgewählt
    - [ ] Zielgruppe „Extern“, Status „Testen“, meine Gmail-Adresse als Testnutzer
    - [ ] Web-Client mit genau der Weiterleitungs-URI `https://lhaiwldmhzkkhowherym.supabase.co/auth/v1/callback`
    - [ ] Google-Provider in Supabase aktiv, Client-ID und Schlüssel gespeichert
    - [ ] Redirect URL `ch.fitafter30.prototype://auth` in Supabase eingetragen
12. **Test im Browser**, ohne App: Öffne `https://lhaiwldmhzkkhowherym.supabase.co/auth/v1/authorize?provider=google`.
    - Es muss die Google-Kontoauswahl mit „Fit After 30“ erscheinen.
    - Nach der Auswahl darf eine Fehlerseite von localhost kommen. Das ist in Ordnung: Die Anmeldung klappt, nur der Rücksprung ist für die App gedacht.
    - Zeigt Google „Fehler 400: redirect_uri_mismatch“, stimmt die URI aus Schritt 7 nicht.
    - Zeigt Google „Zugriff blockiert“ oder „App nicht verifiziert“, fehlt mein Konto als Testnutzer.

## Häufige Fehler

- `redirect_uri_mismatch`: Tippfehler, fehlendes `https://` oder ein Schrägstrich am Ende in der Weiterleitungs-URI.
- „Unsupported provider: provider is not enabled“: In Supabase ist Google nicht eingeschaltet oder nicht gespeichert.
- „Access blocked: … has not completed the Google verification process“: Das Konto ist nicht als Testnutzer eingetragen.
- Nach der Anmeldung öffnet sich statt der App eine localhost-Seite: `ch.fitafter30.prototype://auth` fehlt unter „Redirect URLs“ in Supabase.

Die Kaufprüfung über die „Google Play Android Developer API“ und ein Dienstkonto richten wir **nicht jetzt** ein. Dafür muss die App zuerst in der Play Console angelegt sein.
