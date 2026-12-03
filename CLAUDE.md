# Kremstal Pixel Golf – Hinweise für Claude

Browser-Golfspiel für den realen Golfclub Kremstal (18 Loch, Par 72). Das ganze Spiel steckt in **einer Datei**:
`index.html` (Canvas + Vanilla JS, kein Build). Live über GitHub Pages: https://regge1.github.io/kremstal-retro-golf/
Der Nutzer schreibt Deutsch – Antworten, Kommentare im Code und Commit-Nachrichten auf Deutsch.

## Arbeitsweise (vom Nutzer so gewünscht)
- Vor größeren Änderungen **erst Fragen stellen**, bei Optik-Änderungen eine **Vorschau** zeigen (z. B. Vorher/Nachher-Bild).
- Änderungen selbst im Browser testen (Handy-Format, z. B. 390 × 760), dann fragen: „Soll ich committen und auf GitHub hochladen?“
- **Nur committen und pushen, wenn der Nutzer zustimmt** (meist mit „Ja, hochladen“). Jede Zustimmung gilt nur für diesen einen Upload.
- **Die E-Mail-Adresse des Nutzers nie sichtbar machen** – nicht in Commits, Dateien oder Texten. Commits nur mit
  `regge1@users.noreply.github.com` als Autor-Adresse (vor dem Commit `git config user.email` prüfen).
- Getestet wird am Handy (GitHub Pages) und am Laptop (lokal). Spielwerte schickt der Nutzer aus dem Testmodus –
  diese als neue Standardwerte in `TUNE_DEF` eintragen.

## Vorgaben zum Spiel
- Nur die Spielmechanik eines bekannten Pixel-Golf-Spiels ist Vorbild; Grafik und Name sind eigen. Keine Originalinhalte nachbauen.
- Scorecard: Abschlag **WEISS** (Längen und Par aus der echten Scorecard, `COURSE`). Scorecard ohne HCP und ohne IN/OUT.
- Platz = **eine große Karte** nach dem Übersichtsplan des Clubs (Norden oben, `PLAN`), Länge aus der Scorecard.
- Kamera: vor jedem Schlag bei der Figur → Schwenk zum Zielpunkt → bei SCHLAG zurück zur Figur → im Flug dem Ball folgen.
  Scrollen per Ziehen/Mausrad. Sichtbreite Standard 200 (Mittelweg); Figur im selben Pixelraster wie die Karte (`SZ=Z`).
- Grüns ≈ 9 Figurenhöhen (`KG = 2.3`), einheitlich hellgrün; Gefälle-Pfeile nur dezent.
- Schläger: Driver (nur vom Abschlag), Holz 3/5 (nur Abschlag/Fairway), Eisen 2–9, P-/S-Wedge, Putter. Kein Hybrid.
- Abschlag-Richtung immer entlang des Fairways (außer das Grün ist erreichbar).
- Regeln: Aus (Ball ruht hinter einer Aus-Linie) = +1 und Wiederholung mit Hinweis in der Bildmitte; Baum/Wald = Dialog
  „Droppen (+1)“ oder „vom Lie spielen“; Wasser = Drop am nächsten trockenen Punkt, nicht näher zur Fahne;
  tiefes Rough (dunkelgrün) = nur P- oder S-Wedge.
- Farben gedeckt (Fairway hell/gelbgrün, Rough oliv, Wald dunkel), Übergänge gepixelt, lange Schatten nach links unten.
- Keine Cartwege; Bunker nie auf der Fairway/Rough-Kante.

## Bahn-Anpassungen
- Der Nutzer bearbeitet Bahnen am Laptop im Werkzeug „Bahnen prüfen“ (Pause → Testmodus) und exportiert
  `referenz/kremstal-bahnen.json`. Dieser Export wird **minifiziert** (Zahlen auf 2 Nachkommastellen) als `COURSE_EDITS`
  in `index.html` übernommen. Lokale Browser-Änderungen (`kpg_edits`) haben Vorrang.
- Der Ordner `referenz/` (Videos, Übersichtsplan, Scorecard, Export, lokaler Server `serve.ps1`) ist **nicht** im
  Repository (gitignored) – in einer Cloud-Sitzung fehlt er. Neue Exporte gibt es nur vom Laptop.

## Offen / später
- Figuren detaillierter (zurückgestellt), Cloud-Rangliste noch nicht eingerichtet, echter iPhone-Test.
