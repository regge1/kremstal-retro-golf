# GC Kremstal Golf – Hinweise für Claude

Browser-Golfspiel für den realen Golfclub Kremstal (18 Loch, Par 72). Canvas + Vanilla JS, kein Build.
Live über GitHub Pages (Stand von `main`): https://regge1.github.io/kremstal-retro-golf/

## Dateien
- `index.html` – das Spiel: Grafik, Oberfläche, Steuerung, Testmodus-Anzeige, Werkzeug „Bahnen prüfen“.
- `physik.js` – Platz, Gelände, Bäume, Ballphysik, Regeln, `TUNE_DEF`/`TUNE` und Nachrechnen (`replayHole`), ohne DOM/Canvas –
  wird später auch vom Server für die Rangliste genutzt. Spiel und Nachrechnen müssen exakt gleich rechnen: kein `Math.random`
  in der Physik (nur `rng` mit Startwert), nach Physik-Änderungen eine Bot-Runde im Browser mit `replayHole` in Node vergleichen.
  In `physik.js` nur `DM.sin/cos/atan2/log/pow/hypot` statt `Math.*` (bitgenau gleich auf jedem Gerät).
- `rangliste.js` – Anbindung an den Ranglisten-Server (Supabase): Anmeldung per Code, Spielername, Runde starten/abgeben,
  Rangliste laden; ohne Oberfläche. `lib/` – Supabase-Bibliothek (MIT), wird erst bei Bedarf geladen. Test mit Server: `?rangliste=test`.
- `bahnen.js` – Platzdaten, von Hand gepflegt: `COURSE`, `NINE_NAMES`, `LAYOUTS`, `PLAN`, `PLAN_M`, `PLAN_X0/Y0`.
- `bahnen-edits.js` – `COURSE_EDITS`, **automatisch erzeugt** (nie von Hand bearbeiten, nur bei Bedarf gezielt mit grep lesen – groß).
- `werkzeug/bahnen-uebernehmen.py` – schreibt `bahnen-edits.js` aus einem Werkzeug-Export.
- `server/schema.sql` – Datenbank der Rangliste (Supabase, Projekt in Frankfurt): Tabellen `spieler` (Spielername) und
  `runden`, Zugriffsregeln, Funktionen `rangliste('woche'|'gesamt')`, `versuche_uebrig()`,
  Sperre ab der 4. Runde pro Woche und Sonntag 24:00 als Rundenschluss (Trigger), `alte_runden_aufgeben()` (nur Server). Wird im Supabase-SQL-Editor ausgeführt, nie Schlüssel ins Repository.
- `supabase/functions/` – Server-Funktionen `runde-starten`, `runde-abgeben` (Deno/TypeScript), gemeinsamer Code in `_shared/`.
  `server/physik-bundle.mjs` packt `bahnen.js`, `bahnen-edits.js`, `physik.js` für den Server zusammen (Ergebnis nicht
  eingecheckt), `server/test-physik.mjs` vergleicht Spiel- und Server-Rechnung. Hochladen nur über die GitHub Action
  `.github/workflows/supabase-funktionen.yml` (Secret `SUPABASE_ACCESS_TOKEN`). Nach Physik-Änderungen `test-physik.mjs` laufen lassen.
- `VORGABEN.md` – Detail-Vorgaben zum Spiel (bei Bedarf lesen, siehe unten).
- `tutorial/` – Bilder fürs Tutorial (Spiel-Ausschnitte, PNG); Texte in `TUT` in `index.html`.
- `schrift/` – Pixelschriften Tiny5 (Titel, Knöpfe, Spielanzeige) und VT323 (Lesetext), woff2, OFL-Lizenzen, per `@font-face` eingebunden.
- Nach jeder Änderung an `bahnen.js`, `bahnen-edits.js`, `physik.js` oder `rangliste.js` in `index.html` die Version `?v=` des jeweiligen
  `<script src>` erhöhen (sonst lädt das Handy alte Daten aus dem Cache).
Der Nutzer schreibt Deutsch – Antworten, Kommentare im Code und Commit-Nachrichten auf Deutsch.

## Arbeitsweise (vom Nutzer so gewünscht)
- Vor größeren Änderungen **erst Fragen stellen**, bei Optik-Änderungen eine **Vorschau** zeigen (z. B. Vorher/Nachher-Bild).
- Änderungen selbst im Browser testen (Handy-Format, z. B. 390 × 760), dann fragen: „Soll ich committen und auf GitHub hochladen?“
- **Nur committen und pushen, wenn der Nutzer zustimmt** (meist mit „Ja, hochladen“). Jede Zustimmung gilt nur für diesen einen Upload.
- **Die E-Mail-Adresse des Nutzers nie sichtbar machen** – nicht in Commits, Dateien oder Texten. Einzige Ausnahme
  (vom Nutzer ausdrücklich gewünscht): die Kontaktadresse auf der Datenschutz-Seite in `index.html`. Commits nur mit
  `regge1@users.noreply.github.com` als Autor-Adresse (vor dem Commit `git config user.email` prüfen).
- Hochladen = Commit auf `main` pushen (GitHub Pages). Den Sitzungs-Branch danach auf denselben Stand bringen.
- **Ein Thema pro Commit** – keine Sammel-Commits, damit sich einzelne Änderungen gezielt zurücknehmen lassen.
- README.md, VORGABEN.md und diese Datei bei jeder Änderung mitpflegen, wenn sich Werte, Dateien oder Abläufe ändern.
- Kurztest vor jedem Upload (Handy-Format): Startbild → Neue Runde → Loch 1 abschlagen, keine Fehler in der Konsole;
  bei Regel-/Physik-Änderungen zusätzlich den betroffenen Fall (Wasser-Drop, Aus, Baum, Putt, Scorecard).
- Getestet wird am Handy (GitHub Pages) und am Laptop (lokal). Spielwerte schickt der Nutzer aus dem Testmodus –
  diese als neue Standardwerte in `TUNE_DEF` eintragen.

## Vorgaben zum Spiel
Alle Detail-Vorgaben (Kamera, Ball, Loch, Fahne, Schwung, Schläger, Regeln, Farben, Bäume, Wasser, Oberfläche, Figur,
Rundenarten) stehen in **`VORGABEN.md`** – vor Änderungen an diesen Dingen die passenden Punkte dort lesen und mitpflegen.
Immer gültig:
- Nur die Spielmechanik eines bekannten Pixel-Golf-Spiels ist Vorbild; Grafik und Name sind eigen. Keine Originalinhalte nachbauen.
- Auflösung nicht erhöhen; Meter nur in der runden Schwunganzeige.

## Bahn-Anpassungen
- Der Nutzer bearbeitet Bahnen am Laptop im Werkzeug „Bahnen prüfen“ (Pause → Testmodus) und exportiert
  `referenz/kremstal-bahnen.json`. Übernehmen mit `python werkzeug/bahnen-uebernehmen.py` (rundet auf
  2 Nachkommastellen, eine Zeile pro Loch, schreibt `bahnen-edits.js`), danach `?v=` erhöhen.
  Lokale Browser-Änderungen (`kpg_edits`) haben Vorrang.
- Der Ordner `referenz/` (Videos, Übersichtsplan, Scorecard, Export, lokaler Server `serve.ps1`) ist **nicht** im
  Repository (gitignored) – in einer Cloud-Sitzung fehlt er. Neue Exporte gibt es nur vom Laptop.

## Offen / später
- Geschützte Rangliste (alle dürfen mitspielen, Wochen- und Gesamtwertung, keine Preise, ohne Login = „Training“):
  Schritt 1 (Physik nachrechenbar) und Spiel-Seite (Rundenwahl, Reiter, Probe-Modus) erledigt; Supabase-Datenbank (`server/schema.sql`) und Server-Funktionen (`supabase/functions/`) vorbereitet; Anbindung im Spiel (Code-Anmeldung, Spielername, Abgabe,
  Rangliste vom Server) fertig; Mailversand über Brevo getestet, `RANK_READY = true` (für alle freigeschaltet).
  Offen: echter iPhone-Test.
- Auflösung nicht erhöhen.
