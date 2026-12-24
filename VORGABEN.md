# GC Kremstal Golf – Vorgaben zum Spiel

Ausgelagert aus `CLAUDE.md` (wird dort nicht bei jeder Nachricht mitgeladen). **Vor jeder Änderung an Grafik, Kamera,
Schwung, Regeln, Oberfläche oder Figur die passenden Punkte hier lesen** und bei Änderungen mitpflegen.

- Nur die Spielmechanik eines bekannten Pixel-Golf-Spiels ist Vorbild; Grafik und Name sind eigen. Keine Originalinhalte nachbauen.
- Scorecard: Abschlag **WEISS** (Längen und Par aus der echten Scorecard, `COURSE`). Scorecard ohne HCP und ohne IN/OUT.
  Aussehen: helle Karte in Clubgrün, ein Stück in der Bildmitte, Spiel dahinter abgedunkelt; oben große Figur (Porträt aus der Figurenwahl),
  Spielername (nur Ranglisten-Runde, Training: „DEINE RUNDE“), Lochergebnis und Stand zu Par; Tabelle ohne Zeilen-Beschriftung und ohne Schlagsumme.
  Tabelle am Rundenende gleich.
- Platz = **eine große Karte** nach dem Übersichtsplan des Clubs (Norden oben, `PLAN`), Länge aus der Scorecard.
- Kamera: vor jedem Schlag bei der Figur → Schwenk zum Zielpunkt (Schlägerwechsel bewegt die Kamera nicht, `camL`; Tipps auf/neben Bedienfelder setzen kein Ziel, `onHud`) → steht, bis Stärke und Treffer fixiert sind → nach dem Treffer-Tipp gleichmäßig zurück zur Figur (`camBack`, Schlag erst nach Ankunft) → im Flug dem Schatten (Bodenpunkt) folgen –
  der Ball steigt sichtbar darüber auf (wie in der Vorlage). **Putter:** kein Schwenk zum Zielpunkt, Kamera bleibt beim Zielen, Schwung und Rollen
  bei der Figur (fährt nur mit, wenn der Ball den mittleren Bildbereich ±30 % verlässt), danach sanft zum Ball. Ball = schlichtes weißes 2×2-Quadrat (immer gleich groß, wie Vorlage),
  liegend 2×1-Schatten direkt darunter (Boden 20 % dunkler), im Flug 2×2-Schatten am Boden. Loch wie Vorlage: 4×4 ohne Ecken
  (oben olive Graskante, braune Lochwand, helles Lochfutter 2 px, dunkelgrauer Boden; nur Grafik). Sichtbare Höhe `BALL_VZ` = 1,2 (doppelt wie früher, nur Grafik).
  Scrollen per Ziehen/Mausrad, im Spiel nur rund ums aktuelle Loch (Bildmitte max. `SCROLL_RAND` = 15 m über Abschlag, Grün, Spiellinie und Ball hinaus, ≈ ½ Bildschirm – spart Kachelaufbau); im Werkzeug ganze Karte. Sichtbreite Standard 140 (am Handy 6 Gerätepixel je Spielpixel wie Vorlage); Figur im selben Pixelraster wie die Karte (`SZ=Z`).
- Schwung: Stärke-Strich `TUNE.pwr` = 65 %/s, bei Eisen 2–9 × `TUNE.pwrIron` (0,85) langsamer; langsamer Start wie Vorlage (`TUNE.pwrStart` 0,35, `TUNE.pwrRamp` 0,8 s, Zeit bis 100 % bleibt gleich); Zeiger nur innerhalb des Rings.
  Rücklauf immer ≈ gleich lang wie beim vollen Schlag (Tempo `TUNE.acc` × Stärke/100, mindestens `TUNE.accMin` = 0,7; Putter × `TUNE.accPutt` = 1,45, beim Putter Mindesttempo `TUNE.accPuttMin` = 0,4, damit kurze Putts nicht zu schnell zurücklaufen). Nach dem Treffer-Tipp 0,3 s Abschwung (`STRIKE_T`, Zustand `strike`), dann Abflug. Die Schwunganzeige bleibt danach
  unverändert stehen bis zum nächsten Schlag (`meterFrozen`).
  Grüne Zone = Schläger-Breite (`CLUBS.win`) × Lage (`LIE.zw`): Wedge sehr breit, Driver am Abschlag breit, Holz im Rough ganz schmal.
  Ziellinie wie in der Vorlage: Markierungen (4×4 rund = Lochgröße, ohne Schatten) 25/50/75/100 % (alle rot, helle Mitte), voller roter Punkt = Weite nach dem Ausrollen (`totalLen`; nicht dunkel, sonst wie das Loch).
  Putten: je Strich der Schwunganzeige ein runder roter Punkt bei `puttLen(25/50/75/100)`, nicht nur bis zum Loch. Die Punkte laufen beim Drehen
  auf Bildschirmpixel genau (nicht in Kartenpixel-Sprüngen), die Kamera steht dabei still (`camA`).
  Kein grüner Hilfspfeil (Stärke bis zur Fahne) in der Schwunganzeige – bei keinem Schläger.
- Grüns ≈ 9 Figurenhöhen (`KG = 2.3`), einheitlich hellgrün; Gefälle-Pfeile nur dezent, Pixel nur waagrecht/senkrecht
  aneinander (schräg = Winkel, gerade = Treppen-Winkel).
- Schläger: Driver (nur vom Abschlag), Holz 3/5 (nur Abschlag/Fairway), Eisen 2–9, P-/S-Wedge, Putter. Kein Hybrid.
- Abschlag-Richtung immer entlang des Fairways (außer das Grün ist erreichbar). Zielautomatik (`autoAim`/`simLand`) rechnet Aufsprung und
  Ausrollen mit Gefälle wie `stepBall` nach und meidet Wasser-Nähe (3–4 m) und steile Böschungen; Wind berücksichtigt sie nicht.
- Regeln: Aus (Ball ruht hinter einer Aus-Linie) = +1 und Wiederholung mit Hinweis in der Bildmitte; Baum/Wald = Dialog
  „Droppen (+1)“ oder „vom Lie spielen“; Wasser = **kein Droppen, kein Dialog**: +1 und direkt weiter **vor dem Wasser**
  (Golfregel 17.1d): vom Punkt, an dem der Ball die Wassergrenze überquert hat, auf der Fahnenlinie zurück bis zur ersten frei bespielbaren Stelle
  (`waterSpot`); das Wasser darf nie umgangen werden, sonst nochmal von der letzten Stelle; Hinweis „IM WASSER“;
  Drop-Stellen: zuerst Richtung Fairway (`DROP_STEP` = 5 m, sonst erste freie Stelle), erst danach in Fahnenlinie zurück;
  tiefes Rough (dunkelgrün) und tiefer Bunker (Topfbunker, dunklerer Sand, breite Schattenkante; `pots`) = nur P- oder S-Wedge,
  Weite wie tiefes Rough. Dort bleibt der Ball bei der Landung sofort stecken und ist auf der Bahn unsichtbar.
  Waste Area verhält sich wie ein Bunker (gleiche `LIE`-Werte, `TUNE.bunker`).
  Putter nur auf Fairway/Vorgrün/Grün. Fahne nur beim Putten vom Grün draußen (bleibt nach dem Einlochen draußen), sonst echte Stange (Ball prallt leicht ab, kann einfallen).
  Treffer im Flug wie gezeichnet (`PIN_TX`, `PIN_RF`, `PIN_TX` = 15, `PIN_H` = `PIN_TX`/(TEX·`BALL_VZ`) ≈ 4,2 m aus der Zeichnung) – kein „Durchfliegen“; rollend dünne Stange (`PIN_R`).
  Fahne wie Vorlage: Stange 2 px schwarz-weiß geringelt (`PIN`), kleiner roter Wimpel (`FLAG`), kein Schatten.
  Liegt/rollt der Ball hinter dem Loch (im Bild darüber), verdeckt die Fahnenstange den Ball (`drawPin` nach dem Ball).
- Driver/Hölzer: Abflugwinkel × `TUNE.woodH` (Standard 1,0; kleiner = flachere Flugbahn).
  Flug der Hölzer schneller abgespielt (`TUNE.woodSpd` = 1,15, nur in der Luft; Physik unverändert).
- Aufsprung: auf Fairway/Rough wie in der Vorlage einmal deutlich hoch (`TUNE.bounce`); auf Grün/Vorgrün hoher Absprung
  (`TUNE.bounceG`) mit Weiterspringen auch nach steilem Lob (`TUNE.skidG`), danach kein Sprung mehr, nur Ausrollen.
- Nach dem Loch: Ergebnis groß in der Bildmitte; Strahlen nur bei Ergebnissen besser als Par (Birdie, Eagle, Albatross, Hole in One).
- Farben kräftig, aber natürlich (Palette `C`: Fairway satt hellgrün, Rough grün, Wald dunkel; Bäume mit mehr Licht/Schatten, `TREE_PALS`).
  Bunker-/Vorgrünkanten wie bisher (keine zusätzlichen Umrisse, Figur unverändert). Übergänge gepixelt, lange Schatten nach links unten
  (Form je Baumart: Laubbaum/Busch rundlich, Pappel lang und schmal, Tanne spitz mit gezackten Astetagen).
- Bäume groß wie im Vorbild: Laubbaum ≈ 3,5 Figurenhöhen hoch, Krone ≈ 2 breit, hochoval; Tanne/Busch 1,5×.
  **Pappel nicht vergrößern** (bisherige Größe). Nur Grafik, Kollision unverändert.
- Baumpixel werden je Baum zwischengespeichert (`treePix`/`blitTree`), sonst ruckelt der Kartenaufbau.
- Kacheln im Hintergrund stückweise bauen (`tileGen` mit `yield`, höchstens `PREFETCH_MS` = 4 ms pro Bild; Reihenfolge: rund um die Kamera →
  Zielpunkt → weitere Umgebung). Eine Kachel am Stück kostet am Handy 20–80 ms → sichtbare Kamera-Ruckler. Schwunganzeige: Grundbild
  zwischengespeichert (`meterBase`), pro Bild nur Zeiger/Tipp-Striche/Weite und nur bei Änderung neu.
- Nach Baumtreffer, Wasser und tiefem Rough bleibt die Kamera sofort stehen (`camHold`), wie in der Vorlage: Baum = Ball fällt sichtbar aus der Krone
  (`fall`, nur Anzeige), dann Figur + Dialog; Wasser = Ringe, 1,1 s Pause, Figur am Ufer; tiefes Rough = Ball weg, 1,1 s Pause, Figur dort.
  Beim Dialog ist die Bedienung unten ausgeblendet.
- Blumenbeet muss als Beet erkennbar sein: Laub, dunkler Umriss, Erdstreifen unten, einzelne Blüten (Kreuzform) in mehreren Farben – kein Pixelrauschen.
  Tiefes Rough: dunkel, gezackter Umriss, Halme hängen unten über.
- Wasserufer wie im Vorbild: Nordufer mit Erdböschung + türkisem Saum + Schaumlinie, sonst dunkler Umriss + schmaler Saum (nur Grafik).
  Wasser etwas heller (`#2c8acb`), aber nicht so hell wie im Vorbild.
- Keine Cartwege; Bunker nie auf der Fairway/Rough-Kante.
- Oberfläche: Pixelschrift Tiny5 für Titel, Knöpfe und Spielanzeige; Lesetext (Anleitung, Hinweise, Rangliste, Scorecard,
  Datenschutz) in VT323, etwa 4 px größer als früher in Tiny5 (Fließtext 15–17 px); Knöpfe weiß mit grüner Schrift (Hauptknöpfe `.gold` = grün mit weißer Schrift), Umriss per `--ol`
  (freie Ecken); Felder dunkelgrün mit Rasenstreifen (`--stripes` aus `makeStripes`); Schwunganzeige Pixel für Pixel im Raster der Karte (saubere Pixelkanten wie Vorlage, dunkler Außenrand 2 Pixel, kein weißer Rand, Zeiger und Tipp-Striche als feine, geglättete Linie (1,2 Pixel, dunkler Rand) über die ganze Ringbreite, stufenlos geneigt (`mTilt`): genau unten senkrecht, im grünen Bereich höchstens ca. 5° schräg, ab 40° zur Radmitte – kein Umspringen, Anzeige 180 px, Zahlen im selben Raster, Skala-Zahlen
  mit 2 Pixeln Abstand; Rad endet rechts unten bei `M_LO` = −14, roter Bereich kürzer, grüne Zone unverändert; verpasst = −20 wie bisher; kein dunkler Strich direkt neben der grün/orange/roten Zone – wirkte wie eine Skala-Marke). Geländeränder pixelgenau (1-Pixel-Stufen, keine 2×2-Treppen).
  **Meter nur in der runden Schwunganzeige** (kein „Zur Fahne“, keine Lochlänge, keine Schlägerweite, nicht bei Lochansage/Drop).
- Figur: Rechtshänder, 4 Ansichten je nach Stand zum Ball (Seite rechts/links, vorn, hinten), Schwung als feste Bildfolge,
  Putten mit eigenem kurzen Pendel. Auf der Bahn kleine Figur (so lassen), in der Auswahl große Porträts mit Animation
  (48 × 84, Stil der Vorlage: schlank, auf den Schläger gestützt, Umriss + Innenkanten; freundliches Lächeln;
  moderne Golfmode ohne Markenlogos: Herr Funktions-Polo kobaltblau mit weißem Brustbalken, anthrazit Jogger, weiße Sneaker, Kappe mit dunklem Schild;
  Dame ärmelloses Polo koralle, hoher weißer Faltenskort, weiße Sneaker, Visor, Pferdeschwanz).
- Rundenarten: NEUE RUNDE → Auswahl RANGLISTEN-RUNDE / TRAINING → Figur. Ranglisten-Runde = feste `TUNE_DEF`-Werte (`rankTune`),
  offizielle Bahnen (bei lokalen `kpg_edits` erst „OFFIZIELLE BAHNEN LADEN“, `OFFICIAL` in `physik.js`), kein Testmodus/Werkzeug,
  kein Fortsetzen, Abbruch = aufgegeben (zweimal tippen), oben im Spiel „RANGLISTE“ bzw. „TRAINING“.
  RANGLISTE ist ein Knopf: hält das Spiel an und zeigt den aktuellen Stand (ohne NEUE RUNDE/ABMELDEN), ZURÜCK ZUM SPIEL setzt fort.
  Rangliste mit Reitern WOCHE / GESAMT / MEINE (nur Gerät). Wertung: beste Runde je Spieler; bei gleichen Schlägen
  mehr Birdies oder besser vorne, dann weniger Löcher über Par, sonst gleicher Platz. Höchstens 3 Ranglisten-Runden
  pro Woche (Montag–Sonntag); Sonntag 24:00 noch nicht fertig = aufgegeben; abgebrochen = aufgegeben, der Versuch ist verbraucht.
  Runde unter 5 Minuten = abgelehnt; Spiel-Update während der Runde = Runde gestrichen, Versuch zurück. Server für alle freigeschaltet (`RANK_READY = true`);
  mit `false` wären es Probe-Runden (Test mit Server dann: `?rangliste=test`). Anmeldung mit 6-stelligem Code per E-Mail, Spielername fix (3–16 Zeichen, eindeutig).
  Der Name hängt an der E-Mail-Adresse: ABMELDEN fragt nach und zeigt die Adresse; auf der Namensseite führt ANDERE ADRESSE zurück zur Anmeldung.
- Tutorial: Knopf TUTORIAL am Startbild, 9 Seiten (Bild aus dem Spiel + kurzer Text, du-Form, einfach), beim allerersten
  Start automatisch (kein `kpg_scores`/`kpg_round`, Merker `kpg_tut`); ANLEITUNG bleibt unverändert zum Nachschlagen.
- Bäume/Büsche, deren Stamm weiter unten im Bild steht, verdecken Figur und Ball leicht durchscheinend
  (`TREE_SEE` = 0,5, wie im Vorbild), Aus-Pfähle und OB-Schilder ganz.
