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
| Zielen | auf den Platz tippen / ziehen, ◀ ▶ fein | Klick/Ziehen, ← → (Shift = grob) |
| Schläger | ▲ ▼ | ↑ ↓ |
| Schlag | SCHLAG 3× tippen: Start → Stärke → Genauigkeit (grüne Zone) | Leertaste oder Klick |
| Pause | II | P / Esc |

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
- `COURSE`: echte Scorecard des GC Kremstal (Abschlag **Gelb**): Par, Länge, HCP und welches Bahn-Layout
  (`lay`) verwendet wird. Loch 1–9 = A – Bergergutkurs, 10–18 = B – Panoramakurs.
- `LAYOUTS`: 18 Bahn-Layouts `H01` … `H18`, nachempfunden den Birdiebook-Grafiken der jeweiligen Löcher.
  Koordinaten sind relativ (u = quer 0–1, v = Abschlag 0 → Grün 1); das Spiel skaliert jede Bahn automatisch
  auf die echte Meterlänge.

Maßstab: 1 Grafik-Pixel = 1 m. Die Grüns sind bewusst größer als in echt dargestellt (Faktor `KG`), damit
das Verhältnis Grün : Spielfigur dem Vorbild entspricht (Grün ≈ 6–8 Figurenhöhen breit). Ein Schlag dauert
wie im Vorbild nur rund 2 Sekunden Flugzeit.

Der Ordner `referenz/` enthält nur eine Kopie des Referenzvideos plus einen kleinen lokalen Viewer
(`serve.ps1`, nur localhost) – für das Spiel wird er nicht gebraucht und kann gelöscht werden.

## Spielregeln (Sonderfälle)
- **Wasser / Aus:** +1 Strafschlag, erneut von der letzten Position.
- **Baum:** Fliegt der Ball in einen Baum, bleibt er hängen. Weiter geht es ohne Strafschlag mit etwas
  Abstand zum Eintrittspunkt in Richtung Fahne (erste freie Stelle außerhalb der Baumkronen). Ist dort
  dichter Wald oder Wasser, wird der Ball Richtung letzter Position zurückgelegt.
- **Bunker / Waste-Areas** liegen immer komplett im Fairway oder komplett im Rough, nie auf der Kante.
