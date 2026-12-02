# Kremstal Pixel Golf – Version 1

Browser-Golfspiel (Hochformat, Pixel-Look aus der Vogelperspektive), eine einzige Datei: `index.html`
(Canvas + Vanilla JS, keine externen Bibliotheken). Alle Grafiken werden im Code erzeugt.

## Starten
- Lokal: `index.html` im Browser öffnen.
- iPhone: Datei auf einen beliebigen Webserver/Hosting legen (z. B. GitHub Pages, Netlify) und in Safari öffnen.
  Tipp: „Zum Home-Bildschirm“ → läuft dann im Vollbild.

## Steuerung
| Aktion | Handy | Desktop |
|---|---|---|
| Zielen | auf den Platz tippen, ◀ ▶ fein | Klick, ← → (Shift = grob) |
| Platz ansehen | mit dem Finger über den Platz ziehen | Maus ziehen oder Mausrad |
| Schläger | ▲ ▼ | ↑ ↓ |
| Hinweis | Driver nur vom Abschlag; Schläger: Driver, Holz 3/5, Eisen 2–9, P-/S-Wedge, Putter | |
| Automatisches Ziel | Vor jedem Schlag wählt das Spiel Schläger und Richtung so, dass der Ball möglichst gut liegt (z. B. Fairway statt über den Wald, Vorlegen vor Wasser). Ändern wie gewohnt. | |
| Schlag | SCHLAG 3× tippen: Start → Stärke (Bogen, über 100 = roter Überzieh-Bereich) → Genauigkeit (grüne Zone unten) | Leertaste oder Klick |
| Pause | II | P / Esc |

## Bäume
Vier Baumarten in verschiedenen Größen: Laubbaum, Tanne, Pappel und Busch (Busch ist niedrig – der Ball fliegt darüber).
Obstbäume nur bei den Apfelbaumreihen der Layouts. Bäume stehen wie im Vorbild dicht am Fairway (ab ca. 4 m) und am Grün (ab ca. 7 m).

## Gefälle
Gefälle wirkt nur in den Feldern mit Pfeilen (Fairway und Grün). Die Pfeile zeigen die Richtung, ihre Größe die Stärke:
**kleine Pfeile = starkes Gefälle, große Pfeile = schwaches Gefälle**. Rollt der Ball aus einem Feld heraus, wirkt kein
Gefälle mehr. Auf jedem Grün gibt es mehrere Felder mit unterschiedlicher Richtung und Stärke.

## Testmodus (Pause → TESTMODUS)
Regler für Schwung (Tempo, grüne Zone, Überziehen, Hook/Slice), Ballflug (Schwerkraft, Weite, Ausrollen, Wind),
Untergrund (Rough, Bunker), Putten (Grün-Bremse, Gefälle, Loch) und Kamera (Sichtbreite, Pause vor dem Zielschwenk).
Änderungen wirken sofort und bleiben im Browser gespeichert. „WERTE KOPIEREN“ liefert die geänderten Werte als Text
(zum Übernehmen als neue Standardwerte), „STANDARDWERTE“ setzt alles zurück. Außerdem: zu einem beliebigen Loch springen
oder das aktuelle Loch neu starten (nur zum Testen – übersprungene Löcher bleiben ohne Ergebnis).

## Cloud-Rangliste einrichten
Ohne Einrichtung speichert das Spiel die Rangliste **lokal** im Browser. Für eine gemeinsame Cloud-Rangliste
oben im `<script>` den Block `CLOUD` ausfüllen.

### Variante A: Supabase (empfohlen, kostenloser Plan reicht)
1. Projekt auf supabase.com anlegen.
2. Im SQL-Editor ausführen:
```sql
create table public.scores (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 16),
  strokes int not null check (strokes between 18 and 162),
  to_par int not null,
  player text check (player in ('m','f')),
  created_at timestamptz not null default now()
);
alter table public.scores enable row level security;
create policy "public read"   on public.scores for select using (true);
create policy "public insert" on public.scores for insert with check (true);
```
3. Unter *Project Settings → API* die Project-URL und den **anon public** Key kopieren:
```js
const CLOUD = { provider:'supabase', supabaseUrl:'https://xxxx.supabase.co', supabaseKey:'eyJ...', table:'scores', firebaseUrl:'' };
```

### Variante B: Firebase Realtime Database
Datenbank anlegen, Regeln z. B. `{"rules":{"scores":{".read":true,".write":true}}}` und
`provider:'firebase', firebaseUrl:'https://<projekt>-default-rtdb.europe-west1.firebasedatabase.app'` setzen.

Hinweis: Beide Varianten sind „offene“ Ranglisten (jeder kann Einträge schreiben). Für V1 okay –
Schutz gegen manipulierte Scores wäre ein Thema für später.

## Platz anpassen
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
erzeugt. Die Kamera zeigt nur einen Ausschnitt (≈ 80 m breit), startet bei der Spielfigur, schwenkt dann zum
Zielpunkt, beim Schwung zurück zur Figur und folgt im Flug dem Ball. Weiter schauen: über den Platz ziehen. Kein Zoom beim Putten.

Maßstab: Physik in Metern, Grafik mit 2 Texeln pro Meter (`TEX`). Die Grüns sind bewusst größer als in echt (Faktor `KG`),
damit das Verhältnis Grün : Spielfigur dem Vorbild entspricht (Grün ≈ 9 Figurenhöhen breit, Putter-Reichweite 45 m). Ein Schlag dauert wie im
Vorbild nur rund 2 Sekunden Flugzeit, ein Putt über 10 m rollt gut 1 Sekunde.

Der Ordner `referenz/` enthält nur Kopien der Referenzvideos plus einen kleinen lokalen Viewer
(`serve.ps1`, nur localhost; mit `-Root . -Port 8766` liefert er auch das Spiel lokal aus) – für das Spiel wird er nicht gebraucht und kann gelöscht werden.

## Spielregeln (Sonderfälle)
- **Aus:** +1 Strafschlag, erneut von der letzten Position.
- **Baum / Wald:** Bleibt der Ball im Baum hängen oder im Wald liegen, wählt man: **Droppen (+1 Strafschlag)** oder
  **vom Lie spielen** (ohne Strafschlag, evtl. direkt vor Bäumen).
- **Wasser:** Droppen mit +1 – Bezugspunkt ist die nächste trockene Stelle zum Eintrittspunkt, nicht näher zur Fahne.
- **Droppen:** auf der Linie Fahne → Bezugspunkt schrittweise zurück (▲ näher / ▼ zurück), so weit man will – bis zum Abschlag.
- **Bunker / Waste-Areas** liegen immer komplett im Fairway oder komplett im Rough, nie auf der Kante.
