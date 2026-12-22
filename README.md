# GC Kremstal Golf – Version 1

Browser-Golfspiel (Hochformat, Pixel-Look aus der Vogelperspektive), Canvas + Vanilla JS, keine externen Bibliotheken, kein Build. Alle Grafiken werden im Code erzeugt.

| Datei | Inhalt |
|---|---|
| `index.html` | das Spiel: Grafik, Oberfläche, Steuerung, Testmodus-Anzeige, Werkzeug |
| `physik.js` | Platz, Gelände, Bäume, Ballphysik, Regeln und Nachrechnen einer Runde – ohne Grafik; vom Spiel und später vom Server genutzt (`TUNE_DEF` steht hier) |
| `bahnen.js` | Platzdaten, von Hand gepflegt: Scorecard (`COURSE`), Bahn-Layouts (`LAYOUTS`), Lage im Übersichtsplan (`PLAN`) |
| `bahnen-edits.js` | Bahn-Anpassungen aus dem Werkzeug (`COURSE_EDITS`) – **automatisch erzeugt**, nicht von Hand bearbeiten |
| `werkzeug/bahnen-uebernehmen.py` | übernimmt einen Werkzeug-Export in `bahnen-edits.js` |
| `VORGABEN.md` | Detail-Vorgaben zum Spiel (Grafik, Kamera, Schwung, Regeln, Oberfläche) – Arbeitsgrundlage für Claude |
| `tutorial/` | Bilder fürs Tutorial (Ausschnitte aus dem Spiel, PNG) |
| `schrift/` | Pixelschriften „Tiny5“ (normal + fett, Lizenz `OFL.txt`) und „VT323“ (Lesetext, Lizenz `OFL-VT323.txt`), woff2, SIL Open Font License |

## Starten
- Lokal: `index.html` im Browser öffnen (`bahnen.js`, `bahnen-edits.js` und `physik.js` müssen daneben liegen).
- iPhone: Datei auf einen beliebigen Webserver/Hosting legen (z. B. GitHub Pages, Netlify) und in Safari öffnen.
  Tipp: „Zum Home-Bildschirm“ → läuft dann im Vollbild.

## Steuerung
| Aktion | Handy | Desktop |
|---|---|---|
| Zielen | auf den Platz tippen, ◀ ▶ fein (antippen = 0,5°, halten = flüssig drehen) | Klick, ← → (Shift = grob) |
| Platz ansehen | mit dem Finger über den Platz ziehen | Maus ziehen oder Mausrad |
| Schläger | ▲ ▼ | ↑ ↓ |
| Hinweis | Driver nur vom Abschlag; Schläger: Driver, Holz 3/5, Eisen 2–9, P-/S-Wedge, Putter | |
| Automatisches Ziel | Vor jedem Schlag wählt das Spiel Schläger und Richtung so, dass der Ball möglichst gut liegt (z. B. Fairway statt über den Wald, Vorlegen vor Wasser). Dabei werden Aufsprung und Ausrollen samt Gefälle genau vorausberechnet; Stellen näher als 3–4 m am Wasser oder an einer steilen Böschung gelten als riskant (Wind bleibt Sache des Spielers). Ändern wie gewohnt. | |
| Schlag | SCHLAG 3× tippen: Start → Stärke (Bogen, über 100 = roter Überzieh-Bereich) → Genauigkeit (grüne Zone unten) | Leertaste oder Klick |
| Pause | II | P / Esc |

## Tutorial
- Knopf **TUTORIAL** am Startbild: 9 kurze Seiten mit Bild aus dem Spiel (Willkommen/Anzeige, Zielen & Schläger, Ziellinie (Ringe = Landepunkt bei 25/50/75/100, voller Punkt = nach dem Ausrollen),
  Schlag: Stärke, Schlag: Treffen, Putten/Gefälle/Wind, Wasser & tiefes Rough, Aus (OB), Regeln & Rangliste), WEITER/ZURÜCK/ÜBERSPRINGEN,
  am Ende „LOS GEHT'S“ → Rundenwahl. Texte stehen in `TUT` in `index.html`, Bilder in `tutorial/`.
- Erscheint beim allerersten Start automatisch (nur wenn auf dem Gerät noch nie gespielt wurde: kein `kpg_scores`/`kpg_round`),
  danach gemerkt (`kpg_tut`). Die ANLEITUNG bleibt zum Nachschlagen.
- Ändert sich die Oberfläche sichtbar, die Bilder neu aufnehmen (Handy-Format 390 × 760, doppelte Auflösung, zuschneiden).

## Anzeigen und Knöpfe
- Pixelschrift **Tiny5** für Titel, Knöpfe und Spielanzeige, **VT323** für Lesetext (Anleitung, Hinweise, Rangliste,
  Scorecard, Datenschutz) – beide liegen im Repository, gehen auch ohne Internet.
- Knöpfe weiß mit grüner Schrift, Hauptknöpfe (SCHLAG, Neue Runde, Weiter …) grün mit weißer Schrift, Runde beenden rot;
  2-px-Umriss mit freien Ecken (pixelig abgerundet), helle Kante oben, dunkle unten.
- Anzeigefelder dunkelgrün mit diagonalen Rasenstreifen (Pixelmuster im Raster der Karte, `makeStripes`).
- Die runde Schwunganzeige wird Pixel für Pixel im Raster der Karte gezeichnet (dunkler Außenrand 2 Pixel, innere Kante 1 Pixel, Skala-Striche 1 Pixel; Zeiger und Tipp-Striche als feine, geglättete Linie mit dunklem Rand über die ganze Ringbreite,
  stufenlos geneigt (`mTilt`): genau unten senkrecht, im grünen Bereich nur minimal schräg, ab 40° daneben zur Radmitte – kein Umspringen;
  Anzeige 180 px groß),
  auch die Zahlen (Tiny5, 1 Schriftpixel = 1 Pixel; Skala-Zahlen mit Umriss und 2 Pixeln Abstand zum Rad). Grüne Zone unten in der Mitte
  (0 = unten, 2,1° je Prozent); das Rad endet rechts unten bei `M_LO` = −14 (kürzerer roter Bereich, wie links bis +14) –
  wer dort nicht getippt hat, schlägt wie bisher voll daneben (−20).
- Geländeränder (Abschlag, Grün, Vorgrün, Fairway, Bunker …) werden pixelgenau bestimmt – 1-Pixel-Stufen statt 2×2-Blöcken.
- **Meter-Angaben nur in der runden Schwunganzeige** – keine Entfernung zur Fahne, keine Lochlänge, keine Schlägerweite,
  keine Meter bei der Lochansage und beim Droppen.

## Spielfigur
Die Figur (Rechtshänder) steht immer seitlich zum Ball und schaut quer zur Schlagrichtung – je nach Richtung von der Seite
(nach rechts oder gespiegelt nach links), von vorn oder von hinten. Der Schwung läuft als feste Bildfolge ab: Ausholen
(Ansprechen → halb → oben), beim Schlag Durchschwung (halb → Treffmoment → Ausschwung → Finish). Beim Putten nur ein kurzes
Pendel mit eigenem Putter. Bilder und Schlägerhaltungen: `SWING` und `VIEW_ROWS` in `index.html`.
In der Figurenauswahl erscheinen große, feiner gezeichnete Pixel-Porträts (`buildPortrait`, 48 × 84 Pixel, 3× vergrößert) im Stil der
Vorlage, aber mit eigenen Figuren: schlank, lässig auf den Schläger gestützt, Licht von links, dunkler Umriss und dunkle Innenkanten,
freundliches Lächeln und moderne Golfmode (Herr: Funktions-Polo, Jogger, Sneaker; Dame: ärmelloses Polo, Skort, Sneaker).
Kleine Leerlauf-Animation (atmen, Schläger antippen). Auf der Spielbahn bleibt die kleine Figur.

## Bäume
Vier Baumarten in verschiedenen Größen: Laubbaum, Tanne, Pappel und Busch (Busch ist niedrig – der Ball fliegt darüber).
Obstbäume nur bei den Apfelbaumreihen der Layouts.
Größe wie im Vorbild (gemessen an der Figurenhöhe): Laubbaum ≈ 3,5 Figurenhöhen hoch, Krone ≈ 2 breit und hochoval; Tanne, Busch, Obstbaum
1,5× größer; die Pappel bleibt in der bisherigen Größe. Nur die Darstellung ist so groß (`TREE_S`, `TRUNK`, `LAUB_SY`),
die Kollision bleibt bei der bisherigen Kronengröße.
Steht ein Baum oder Busch vor Ball oder Figur (Stamm weiter unten im Bild), verdeckt er sie zur Hälfte – Figur und Ball
scheinen leicht durch (wie im Vorbild, `TREE_SEE` = 0,5). Aus-Pfähle und OB-Schilder werden ganz verdeckt. Fliegt der Ball höher als der Baum, bleibt er sichtbar. Bäume stehen wie im Vorbild dicht am Fairway (ab ca. 4 m) und am Grün (ab ca. 7 m).

## Farben
Kräftige, aber natürliche Palette (`C` in `index.html`): Fairway satt hellgrün, Rough grüner, Wald dunkler,
Sand heller mit dunklerer Schattenkante; Bäume mit hellerem Licht und dunklerem Schatten (`TREE_PALS`).
Die Bildauflösung bleibt gleich.

## Blumenbeet und tiefes Rough
- **Blumenbeet:** grünes Laub mit dunklem Umriss, unten ein Streifen Erde, darauf einzelne Blüten als kleine Kreuze (rosa, weiß, gelb, rot, violett;
  `FLOWER_COLS`), in Farbgruppen gepflanzt – früher bunte Einzelpixel, die niemand als Beet erkannte.
- **Tiefes Rough:** dunkle Fläche mit vereinzelten hellen Halmbüscheln, dunkler gezackter Umriss, unten hängen Halme über den Rand.
  Am Wasser hat die Uferböschung Vorrang. Nur Grafik, Grenzen unverändert.

## Wasser
Ufer wie im Vorbild: Am Nordufer (Land oberhalb vom Wasser) eine rotbraune Erdböschung mit gezackter dunkler Oberkante,
darunter ein türkis gesprenkelter Flachwasser-Saum und eine helle Schaumlinie; an Seiten- und Südufer ein dunkler Umriss
am Land und ein schmaler Saum im Wasser. Nur Grafik – die Grenze Wasser/Land bleibt gleich.
Das Wasser ist etwas heller als früher (`#2c8acb` statt `#2f78c0`), aber bewusst nicht so hell wie im Vorbild.

## Schwunganzeige und Ziellinie
- Stärke-Strich: läuft mit `TUNE.pwr` (65 %/s) nach oben; bei den Eisen (2–9) langsamer, × `TUNE.pwrIron` (0,85 ≈ 55 %/s).
  Wie in der Vorlage startet er langsam (`TUNE.pwrStart` = 0,35 des Höchsttempos) und wird in `TUNE.pwrRamp` = 0,8 s gleichmäßig
  schneller; `TUNE.pwr` ist der Durchschnitt bis 100 % (Driver ≈ 1,5 s, Eisen ≈ 1,8 s bis 100 %).
  Der Strich (Zeiger) läuft wie in der Vorlage nur innerhalb des Rings, nicht darüber hinaus.
- Rücklauf (nach dem Stärke-Tipp zurück zur grünen Zone): dauert immer etwa gleich lange wie bei einem vollen Schlag (≈ 1,2 s,
  `TUNE.acc` = 95 %/s bei 100 %); bei früh getipptem, kurzem Schlag entsprechend langsamer, mindestens `TUNE.accMin` = 0,7 × Tempo.
  Beim Putten läuft der Rücklauf schneller (× `TUNE.accPutt` = 1,45); Mindesttempo beim Putter `TUNE.accPuttMin` = 0,4,
  damit der Rückschwung bei kurzen Putts nicht zu schnell ist.
- Nach dem Treffer-Tipp schwingt die Figur erst sichtbar durch (Abschwung), der Ball fliegt nach 0,3 s ab (`STRIKE_T`).
- Danach bleibt die runde Schwunganzeige unverändert stehen (Zonen, Striche, Weite) bis zum nächsten Schlag.
- Die grüne Zone (gerader Schlag) hängt von Schläger und Lage ab: Wedges breit (leicht zu treffen), Driver vom Abschlag breit,
  Eisen auf dem Fairway breiter als im Rough; Holz im Rough ganz schmal. Lage-Faktor `zw` in `LIE` (Abschlag 1,3 · Fairway 1,15 ·
  Vorgrün 1,1 · Rough 0,75 · Bunker/Waste 0,7 · Wald/Blumen 0,6 · tiefes Rough/Topfbunker 0,55), Grundbreite `win` in `CLUBS`.
- Ziellinie: Markierungen (4×4, rund, ohne Schatten, so groß wie das Loch) bei 25 / 50 / 75 / 100 % der Schlagweite (alle rot) – passend zu den Strichen der Schwunganzeige;
  voller roter Punkt (ohne helle Mitte, nicht dunkel – sonst verwechselt man ihn mit dem Loch) = normale Gesamtweite bei 100 % nach dem Ausrollen (ebenes Fairway, ohne Wind; `totalLen`). Überziehen schätzt man selbst.
  Beim Putten wie in der Vorlage je Strich der Schwunganzeige (25 / 50 / 75 / 100) ein runder Punkt – genau so weit, wie der Putt
  mit dieser Stärke rollt (`puttLen`, bei 100 = 40 m, `TUNE.putMax`), alle rot, auch über das Loch hinaus.
- Kein grüner Hilfspfeil (Stärke bis zur Fahne) in der Schwunganzeige – die Stärke schätzt man über die Ziellinie.

## Ballflug und Rollen
Flughöhe von Driver und Hölzern: Abflugwinkel × „Driver/Hölzer: Flughöhe“ (Standard 1,0 = Winkel aus der Schlägertabelle,
kleiner = flacher; Weite unverändert). Außerdem fliegt der Ball bei Driver/Hölzern
schneller („Driver/Hölzer: Fluggeschwindigkeit“, Standard 1,15 – nur die Wiedergabe, Weite/Höhe/Wind bleiben gleich).
Eisen 2–9 starten steiler als in der Schlägertabelle (`CLUBS`): Faktor „Eisen: Flughöhe“ im Testmodus (Standard 1,35,
z. B. Eisen 7 mit 50° statt 37°). Die Weite bleibt gleich, der Ball steigt höher und ist länger in der Luft (Wind wirkt
dadurch etwas stärker). P- und S-Wedge starten steiler: Grundwinkel × „Wedges: Flughöhe“ (Standard 1,15) und bei kurzen Schlägen bis zu
„Wedges: Extra-Höhe“ Grad mehr (Standard 20° bei 0 % Stärke, anteilig, max. 75°). Nach der Landung springt der Ball wie in der Vorlage
einmal deutlich wieder hoch („Aufsprung-Höhe“ im Testmodus, Standard 0,34 des Aufpralltempos; Driver auf dem Fairway bei 0,28: ≈ 2 m hoch,
≈ 13 m weit), danach kaum noch, und läuft sanft aus (Reibung je Lage + Bremse mit dem Tempo). Auf Grün und Vorgrün springt er
ebenfalls wie in der Vorlage hoch ab („Aufsprung-Höhe Grün“, Standard 0,30) und springt weiter, auch nach steilem Aufprall
(„Grün: Weiterspringen“, Faktor 0,9), danach rollt er nur noch aus. Der Ball wird auf ganze Bildschirmpixel gezeichnet (nicht aufs Kartenraster), damit er beim
langsamen Rollen nicht springt; auf dem Grün läuft er bis fast zum Stillstand aus.

## Gefälle
Gefälle wirkt nur in den Feldern mit Pfeilen (Fairway und Grün). Die Pfeile zeigen die Richtung, ihre Größe die Stärke
(wie im Vorbild nur aus waagrecht/senkrecht aneinanderliegenden Pixeln – schräg als Winkel, gerade als Treppen-Winkel):
**kleine Pfeile = starkes Gefälle, große Pfeile = schwaches Gefälle**. Rollt der Ball aus einem Feld heraus, wirkt kein
Gefälle mehr. Auf jedem Grün gibt es mehrere Felder mit unterschiedlicher Richtung und Stärke.
Im Testmodus lässt sich die Wirkung getrennt einstellen: **Gefälle Fairway** und **Gefälle Grün + Vorgrün** (Standard 0,95 bzw. 1,7).

## Testmodus (Pause → TESTMODUS)
Regler für Schwung (Tempo, grüne Zone, Überziehen, Hook/Slice), Ballflug (Schwerkraft – Standard 15, Weite, Eisen-Flughöhe, Ausrollen, Wind),
Untergrund (Rough, Bunker), Putten (Grün-Bremse, Gefälle, Loch) und Kamera (Sichtbreite, Pause vor dem Zielschwenk).
Änderungen wirken sofort und bleiben im Browser gespeichert. „WERTE KOPIEREN“ liefert die geänderten Werte als Text
(zum Übernehmen als neue Standardwerte), „STANDARDWERTE“ setzt alles zurück. Außerdem: zu einem beliebigen Loch springen
oder das aktuelle Loch neu starten (nur zum Testen – übersprungene Löcher bleiben ohne Ergebnis).

## Werkzeug „Bahnen prüfen“ (Laptop)
Pause → TESTMODUS → **BAHNEN PRÜFEN (LAPTOP)**. Das Spiel nutzt dann die volle Fensterbreite, rechts ist das Werkzeug-Panel.
- **Übersichtsplan einblenden** (halbtransparent, Deckkraft per Regler). Der Plan liegt nur lokal in `referenz/` –
  das Overlay funktioniert daher nur, wenn das Spiel lokal gestartet wird (nicht auf GitHub Pages).
- **Auswählen / Ziehen:** Abschlag (gelb, eigenes Element: Breite, Tiefe, Drehung im Panel; die Spiellinie bleibt beim
  Verschieben, „AN DEN FAIRWAY-START“ setzt ihn zurück auf den ersten Linienpunkt), Fairway-Punkte (weiß), Grün (grün, Größe im Panel), Fahne (rot),
  Bunker, tiefe Bunker, Wasser, tiefes Rough, Blumenbeete, Waste Areas, Gefälle-Felder (Größe, Richtung, stark/schwach), Aus-Linien-Punkte. Leere Fläche ziehen = verschieben,
  Mausrad = Zoom, Entf = Auswahl löschen. Ohne Auswahl: Fairway- und Rough-Breite der Bahn.
- **Gefälle + / Bunker + / Tiefer Bunker + / Wasser + / Tiefes Rough + / Blumenbeet + / Waste Area +:** neues Element an der Klickstelle. **Baum + / Baum −:** Bäume setzen (Art, Größe) bzw. entfernen.
- **Aus-Linie:** Punkte nacheinander anklicken, „Linie fertig“. Aus-Linien gelten für das gewählte Loch und werden im Spiel
  mit weißen Pfählen gezeigt (Bäume, die weiter unten im Bild stehen, verdecken sie); fliegt oder rollt der Ball darüber, ist er im Aus (+1, nochmal von der alten Stelle).
- **OB-Schild +:** kleines weißes Schild mit roter Aufschrift „OB“ an der Klickstelle (ziehen = verschieben, im Panel löschen).
  Nur Anzeige – ob ein Ball im Aus ist, bestimmt allein die Aus-Linie. Wird mit exportiert (`signs`).
- Änderungen werden sofort im Browser gespeichert und gelten im Spiel. **EXPORT** speichert `kremstal-bahnen.json` im
  Download-Ordner – die Datei nach `referenz/` legen, dann werden die Änderungen fest ins Spiel übernommen:
  `python werkzeug/bahnen-uebernehmen.py` schreibt `bahnen-edits.js` neu (danach in `index.html` die Version `?v=` erhöhen).

Lokal starten (im Projektordner):
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File referenz/serve.ps1 -Root . -Port 8766
```
Dann http://localhost:8766 öffnen.

## Nachrechnen einer Runde (Vorbereitung geschützte Rangliste)
- Jede Runde hat einen Startwert (`roundSeed`, im Training zufällig, später vom Server); jedes Loch bekommt daraus einen eigenen
  (`holeSeed`). Wind, Streuung, Abpraller an Bäumen und Auslippen kommen nur aus diesem Zufall (`rng`), nicht aus `Math.random`.
- Das Spiel schreibt je Loch die Eingaben mit (`roundLog`): Schlag `{c: Schläger, a: Richtung, p: Stärke, v: Treffer}`,
  nach Baum/Wald die Entscheidung `{h:'lie'}` oder `{h:'drop', i: Drop-Stelle}`.
- `replayHole(loch, startwert, eingaben)` in `physik.js` spielt ein Loch ohne Grafik nach und liefert die Schläge
  (oder einen Fehler bei unzulässigen Eingaben). Getestet: Bot-Runden im Browser und in Node ergeben exakt dieselben Scores.
- Die Physik meldet das Ende eines Schlags als Ergebnis (`stepBall` → Aus / Wasser / Baum / Wald / eingelocht / liegt);
  Hinweise, Dialoge und Kamera macht `index.html`.
- Für Sinus, Kosinus, Winkel, Logarithmus und Potenz nutzt `physik.js` eigene Funktionen (`DM`, Verfahren wie fdlibm, nur
  + − × ÷ und Wurzel). So rechnen iPhone (Safari), Android/Chrome und Server bitgenau gleich.
## Rundenarten und Rangliste
- **NEUE RUNDE** öffnet die Auswahl **RANGLISTEN-RUNDE** oder **TRAINING**, danach die Figurenwahl.
- **Ranglisten-Runde:** feste Standardwerte (`TUNE_DEF`, eigene Testmodus-Werte gelten nicht und bleiben gespeichert),
  offizielle Bahnen (`bahnen-edits.js`, ohne lokale Werkzeug-Änderungen), kein Testmodus/Werkzeug im Pausemenü,
  kein Fortsetzen. „RUNDE AUFGEBEN“ (zweimal tippen) beendet sie, sie zählt dann nicht. Im Spiel steht oben „RANGLISTE“.
  Die letzte Ranglisten-Runde wird mit Startwert und Eingaben in `kpg_last_rank` aufgehoben (zum Nachrechnen).
- Sind im Browser eigene Bahn-Änderungen gespeichert (`kpg_edits`), lädt „OFFIZIELLE BAHNEN LADEN“ die Seite für diese
  Sitzung mit den offiziellen Bahnen neu (`sessionStorage` `kpg_official`); die eigenen Änderungen bleiben erhalten
  und werden in dieser Sitzung nicht überschrieben. „EIGENE BAHNEN LADEN“ schaltet zurück.
- **Training:** eigene Einstellungen, zählt nicht, lässt sich fortsetzen. Oben steht „TRAINING“.
- **Rangliste** mit den Reitern WOCHE (Kalenderwoche Montag–Sonntag), GESAMT und MEINE (eigene Runden auf diesem
  Gerät, `kpg_scores`, Training und Ranglisten-Runden gekennzeichnet).
- Der Server ist für alle freigeschaltet (`RANK_READY = true` in `index.html`). Mit `RANK_READY = false` werden
  Ranglisten-Runden wieder **Proben** (spielbar, nicht gewertet; WOCHE und GESAMT zeigen „wird gerade eingerichtet“);
  dann schaltet `?rangliste=test` den Server nur auf diesem Gerät ein, `?rangliste=aus` wieder aus.
- **Anbindung im Spiel** (`rangliste.js`, ohne Oberfläche; Bildschirme in `index.html`):
  - Anmeldung mit **6-stelligem Code per E-Mail** (kein Passwort, kein Link – funktioniert auch, wenn das Spiel am
    Home-Bildschirm liegt oder die Mail auf einem anderen Gerät ankommt). Danach einmalig **Spielername** (fix, für alle sichtbar).
  - Rundenwahl zeigt „Angemeldet als … · Noch n von 3 Ranglisten-Runden diese Woche“. Nach der Figurwahl holt das Spiel den
    Startwert vom Server (`runde-starten`); bei neuer Spiel-Version: „Seite neu laden“ (kein Versuch verbraucht).
  - Rundenende: Abgabe mit „Runde wird geprüft … n/18“, dann GEWERTET · PLATZ x DIESE WOCHE bzw. NICHT GEWERTET mit Grund.
    Ohne Netz wird die Runde gemerkt (`kpg_abgabe`) und beim nächsten Öffnen automatisch abgeschickt (zählt nur bis Sonntag 24:00).
  - WOCHE und GESAMT kommen vom Server (beste 100, eigene Zeile hervorgehoben bzw. zusätzlich unten), darunter ABMELDEN.
  - Datenschutz-Seite im Spiel (Link auf dem Anmelde-Bildschirm).
  - Die Supabase-Bibliothek liegt in `lib/` (MIT-Lizenz) und wird erst geladen, wenn Rangliste oder Ranglisten-Runde geöffnet
    werden – wer nur trainiert, lädt sie nie, und es werden keine fremden Server (CDN) angefragt.
  - Mail-Vorlagen in Supabase (Authentication → Emails → Templates) müssen den Code `{{ .Token }}` enthalten.
- **Datenbank** (`server/schema.sql`, Supabase, Region Frankfurt): `spieler` mit frei gewähltem Spielernamen (3–16 Zeichen,
  eindeutig), `runden` mit Startwert, Eingaben und nachgerechnetem Ergebnis. Das Spiel darf nur lesen; Runden anlegen und
  werten nur die Server-Funktionen. Gewertet wird die beste Runde je Spieler (Woche Montag–Sonntag österreichische Zeit, Gesamt).
  Bei gleichen Schlägen: mehr Birdies oder besser vorne, dann weniger Löcher über Par; sonst gleicher Platz.
  Höchstens **3 Ranglisten-Runden pro Woche** je Spieler. Eine Runde muss bis Sonntag 24:00 der Woche fertig sein, in der
  sie begonnen wurde – sonst gilt sie als aufgegeben.
  Jede begonnene Runde verbraucht einen Versuch; abgebrochene oder durch einen neuen Start ersetzte Runden gelten als aufgegeben.
  Sperren und Ausblenden (`gesperrt`, `versteckt`) nur im Supabase-Dashboard.
- **Server-Funktionen** (Supabase Edge Functions, Ordner `supabase/functions/`):
  - `runde-starten` – prüft Anmeldung, Spielername, Sperre und Versuche, vergibt den Startwert (Zufall des Servers).
  - `runde-abgeben` – nimmt die Eingaben (`roundLog`) entgegen und rechnet mit `physik.js` nach, in Etappen (Supabase erlaubt
    ~2 s Rechenzeit pro Aufruf; eine Runde braucht meist nur einen). Das Spiel ruft erneut auf, solange `status: 'pruefen'` kommt.
  - Regeln: Runde mindestens 5 Minuten, sonst abgelehnt; wird das Spiel während einer Runde aktualisiert (anderer Stand von
    Physik oder Bahnen), wird die Runde gestrichen und der Versuch zurückgegeben.
  - Stand von Physik und Bahnen = die `?v=`-Nummern von `bahnen.js`, `bahnen-edits.js`, `physik.js` in `index.html`
    (z. B. `3.3.5`); das Spiel schickt ihn beim Start mit, bei Abweichung startet keine Runde.
  - Hochladen automatisch per GitHub Action (`.github/workflows/supabase-funktionen.yml`) bei jedem Push auf `main`:
    `server/physik-bundle.mjs` packt die drei Dateien zusammen, `server/test-physik.mjs` prüft, dass der Server exakt wie
    das Spiel rechnet, dann `supabase functions deploy`. Braucht das Repository-Secret `SUPABASE_ACCESS_TOKEN`.
  - Lokal testen: `node server/physik-bundle.mjs && node server/test-physik.mjs`.
- Mailversand: Brevo (SMTP `smtp-relay.brevo.com`, Absender `rangliste@` der Club-Domain, anonymes Tracking), eingetragen in
  Supabase unter Authentication → Emails → SMTP Settings; Mail-Vorlagen mit Code `{{ .Token }}`. Microsoft 365 erlaubt den
  direkten Versand per SMTP-Passwort nicht mehr.
  Die frühere offene Cloud-Rangliste (`CLOUD`) ist entfernt.

## Platz anpassen
Alle Platzdaten stehen in `bahnen.js`.
- `COURSE`: echte Scorecard des GC Kremstal (Abschlag **Weiß**, 6233 m): Par, Länge, HCP und welches Bahn-Layout
  (`lay`) verwendet wird. Loch 1–9 = A – Bergergutkurs, 10–18 = B – Panoramakurs.
- `LAYOUTS`: 18 Bahn-Layouts `H01` … `H18`, nachempfunden den Birdiebook-Grafiken der jeweiligen Löcher.
  Koordinaten sind relativ (u = quer 0–1, v = Abschlag 0 → Grün 1); das Spiel skaliert jede Bahn automatisch
  auf die echte Meterlänge.

Große Platzkarte: Alle 18 Bahnen liegen auf einer gemeinsamen Karte, Lage und Ausrichtung nach dem Übersichtsplan
(Norden oben; `PLAN` = Abschlag- und Grünposition je Loch in Pixeln des Plans, `PLAN_M` = Meter pro Plan-Pixel).
Jede Bahn wird am Abschlag angesetzt, Richtung Grün gedreht und auf ihre echte Länge skaliert. Wo Bahnen eng
beieinander liegen, gewinnt das wichtigere Gelände (Abschlag > Grün > Vorgrün > Wasser > Sand > Fairway > Rough > Wald),
damit Grüns, Teiche und Bunker nicht abgeschnitten werden (z. B. Doppelgrün 4/6). Die Karte wird in Kacheln erst bei Bedarf
erzeugt. Die Kamera zeigt nur einen Ausschnitt (≈ 67 m breit, Sichtbreite 140 im Testmodus – am Handy 6 Gerätepixel je Spielpixel wie in der Vorlage), startet bei der Spielfigur, schwenkt dann zum
Zielpunkt (beim Schlägerwechsel bleibt sie stehen, wo sie ist; Tipps auf Bedienfelder oder knapp daneben verstellen das Ziel nicht), bleibt dort, bis der Schlag in der Schwunganzeige ganz fixiert ist (Stärke und Treffer), fährt dann gleichmäßig (sanft an- und auslaufend, 0,35–1,1 s je nach Entfernung) zurück zur Figur – erst wenn sie dort ist,
wird geschlagen – und folgt im Flug dem Schatten des Balls am Boden – so sieht man den Ball hoch darüber aufsteigen und wieder fallen. Der Ball ist wie in der Vorlage ein weißes 2×2-Quadrat; liegt er, sitzt ein 2×1-Schatten direkt darunter, im Flug ein
2×2-Schatten am Boden. Das Loch ist wie in der Vorlage 4×4 Pixel (olive Graskante, braune Lochwand, helles Lochfutter, dunkler Boden); die Höhe wird doppelt so stark dargestellt wie früher (nur Grafik, Weite unverändert). Weiter schauen: über den Platz ziehen – im Spiel nur rund ums aktuelle Loch (ca. ½ Bildschirm hinter Abschlag bzw. Grün, der Ball ist immer erreichbar; spart Rechenzeit am Handy), im Werkzeug die ganze Karte. Kein Zoom beim Putten.

Maßstab: Physik in Metern, Grafik mit 3 Texeln pro Meter (`TEX`). Die Grüns sind bewusst größer als in echt (Faktor `KG`),
damit das Verhältnis Grün : Spielfigur dem Vorbild entspricht (Grün ≈ 9 Figurenhöhen breit, Putter-Reichweite 40 m). Ein Schlag dauert wie im
Vorbild nur rund 2 Sekunden Flugzeit, ein Putt über 10 m rollt gut 1 Sekunde.

Der Ordner `referenz/` enthält nur Kopien der Referenzvideos plus einen kleinen lokalen Viewer
(`serve.ps1`, nur localhost; mit `-Root . -Port 8766` liefert er auch das Spiel lokal aus) – für das Spiel wird er nicht gebraucht und kann gelöscht werden.

## Spielregeln (Sonderfälle)
- **Aus:** +1 Strafschlag, erneut von der letzten Position (Hinweis „AUS – 1 Strafschlag“ in der Bildmitte).
- **Putter:** nur auf Fairway, Vorgrün oder Grün wählbar.
- **Fahnenstange:** wie in der Vorlage 2 px breit, schwarz-weiß geringelt, 15 px über dem Loch, kleiner roter Wimpel, kein Schatten;
  steckt im Loch und wird nur herausgenommen, wenn vom Grün geputtet wird (nicht beim Putten vom Fairway
  oder Vorgrün, nicht bei Annäherungsschlägen). Nach dem Einlochen bleibt sie so, wie eingelocht wurde (nach einem Putt vom Grün draußen). Sie ist so „stark“, wie sie gezeichnet ist: Im Flug trifft der Ball sie, wenn er sie im Bild berührt
  (bis ca. 4,2 m Flughöhe – so hoch, wie sie neben dem Ball gezeichnet ist –, 0,4 m Abstand); rollend gilt die dünne Stange. Ein Ball, der sie trifft, prallt
  nur leicht ab – quer zur Stange bleibt sein Tempo größtenteils, frontal kommt nur ¼ zurück. Ist er danach langsam genug,
  fällt er direkt ins Loch („An die Stange – und drin!“); zu schnell oder seitlich gestreift springt er weg.
  Rollt der Ball hinter dem Loch vorbei, verdeckt ihn die Stange (er rollt „darunter“ durch).
- **Tiefes Rough (dunkelgrün):** nur P- oder S-Wedge wählbar, weniger Weite, mehr Streuung.
- **Ball im tiefen Rough / tiefen Bunker:** bleibt bei der Landung sofort stecken und ist auf der Bahn nicht zu sehen
  (nur in der Lage-Anzeige oben).
- **Tiefer Bunker (Topfbunker):** dunklerer Sand mit breiter Schattenkante; wie tiefes Rough nur P- oder S-Wedge,
  gleiche Weite und Streuung. Wird im Werkzeug mit „Tiefer Bunker +“ gesetzt.
- **Baum / Wald:** Bleibt der Ball im Baum hängen oder im Wald liegen, wählt man: **Droppen (+1 Strafschlag)** oder
  **vom Lie spielen** (ohne Strafschlag, evtl. direkt vor Bäumen).
- **Wasser** (nach Golfregel 17.1d, vereinfacht): kein Dialog, +1 und direkt weiter. Bezugspunkt ist die Stelle, an der der Ball zuletzt die
  Wassergrenze überquert hat (`waterEntry`), nicht die Eintauchstelle. Von dort geht es auf der Linie Fahne → Grenzpunkt nach hinten bis zur ersten
  bespielbaren Stelle (`waterSpot`: höchstens 4 m neben der Linie, Gras, 1 m vom Ufer, 2,5 m von Baumkronen, nicht im Aus, freie Schlagbahn).
  Nie näher zur Fahne; frontales Wasser liegt immer noch davor. Rollt der Ball von der Fahnenseite zurück ins Wasser, geht es hinter das ganze Wasser.
  Ist die Linie zugewachsen: nächste Stelle auf derselben Uferseite, sonst nochmal von der letzten Stelle (Schlag und Distanzverlust).
- **Ablauf nach Baum / Wasser / tiefem Rough** (aus Videos des Vorbilds vermessen): Die Kamera bleibt sofort stehen. Baum: Ball fällt sichtbar aus der Krone,
  kurze Pause, dann Figur an der Lage + Dialog. Wasser: Ringe, 1,1 s Pause, Figur am Ufer + Hinweis „IM WASSER“. Tiefes Rough: Ball verschwindet, 1,1 s Pause, Figur steht dort.
- **Droppen:** erste Drop-Stelle Richtung nächstes Fairway (5 m, sonst bis zur ersten freien Stelle), danach auf der Linie Fahne → Bezugspunkt schrittweise zurück (▲ näher / ▼ zurück), so weit man will – bis zum Abschlag.
- **Waste Area:** verhält sich wie ein Bunker (gleiche Weite inkl. Testmodus-Regler „Bunker“, Streuung, kaum Ausrollen,
  Ball sinkt ein); nur die Farbe ist anders.
- **Bunker / Waste-Areas** liegen immer komplett im Fairway oder komplett im Rough, nie auf der Kante.
