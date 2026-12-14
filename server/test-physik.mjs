// Prüft, dass der Server genau wie das Spiel rechnet:
//   node server/physik-bundle.mjs && node server/test-physik.mjs [Runden]
// Ein Zufalls-Spieler (absichtlich ungenau: Aus, Wasser, Bäume, Drops) spielt Runden mit der Physik so,
// wie sie im Browser läuft (normales Skript). Dieselben Eingaben werden dann mit dem Server-Bundle
// (Modul, strikt) nachgerechnet – jedes Loch muss exakt gleich ausgehen. Läuft auch in der GitHub Action
// vor dem Hochladen.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RUNDEN = +process.argv[2] || 6;

// Wie im Browser: die drei Dateien als normale Skripte nacheinander
const code = ['bahnen.js', 'bahnen-edits.js', 'physik.js'].map(f => readFileSync(join(ROOT, f), 'utf8')).join('\n;\n')
  + '\n;for (const d of TUNE_DEF) TUNE[d.k] = d.d; applyTunePhys();'
  + '\n;({ replayHole, getBall: () => ball, getHole: () => hole, PUTTER })';
const B = vm.runInContext(code, vm.createContext({ console }));
const { ladePhysik } = await import(join(ROOT, 'supabase/functions/_shared/physik-bundle.js'));
const S = ladePhysik();

// Zufall für den Test-Spieler (unabhängig vom Spiel-Zufall)
let z = 12345;
const zz = () => ((z = (Math.imul(z, 1103515245) + 12345) >>> 0) / 4294967296);

let loecher = 0, schlaege = 0, entscheidungen = 0, abweichungen = 0;
for (let n = 0; n < RUNDEN; n++) {
  const seed = (zz() * 4294967296) >>> 0;
  for (let i = 0; i < 18; i++) {
    const L = [];
    let r = B.replayHole(i, seed, L);
    for (let k = 0; k < 60 && r.err; k++) {
      if (r.err === 'Entscheidung fehlt') { L.push(zz() < .4 ? { h: 'lie' } : { h: 'drop', i: Math.floor(zz() * 3) }); entscheidungen++; }
      else if (r.err === 'Schlag fehlt') {
        const b = B.getBall(), h = B.getHole(), d = Math.hypot(h.cup.x - b.x, h.cup.y - b.y);
        const putt = d < 25 && zz() < .8;
        const c = putt ? B.PUTTER : Math.floor(zz() * B.PUTTER);
        const p = putt ? Math.min(100, 10 + d * 2) : 40 + zz() * 75;
        const a = Math.atan2(h.cup.y - b.y, h.cup.x - b.x) + (zz() - .5) * (putt ? .1 : .9);
        L.push({ c, a, p, v: zz() < .7 ? 0 : (zz() - .5) * 30 });
      } else { L.pop(); }   // unzulässiger Schläger o. Ä.: anderen Schlag versuchen
      r = B.replayHole(i, seed, L);
    }
    const s = S.replayHole(i, seed, L);
    loecher++; schlaege += L.filter(e => e.c != null).length;
    if (JSON.stringify(r) !== JSON.stringify(s)) {
      abweichungen++;
      console.log('ABWEICHUNG Runde', n + 1, 'Loch', i + 1, 'Browser', r, 'Server', s);
    }
  }
}
console.log(`${RUNDEN} Runden, ${loecher} Löcher, ${schlaege} Schläge, ${entscheidungen} Entscheidungen (Lie/Drop) – Abweichungen: ${abweichungen}`);
process.exit(abweichungen ? 1 : 0);
