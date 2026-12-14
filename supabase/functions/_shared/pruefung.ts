// Nachrechnen einer Ranglisten-Runde in Etappen (Supabase erlaubt nur ~2 s Rechenzeit pro Aufruf).
// Jeder Aufruf rechnet ab dem ersten noch nicht geprüften Loch weiter, bis die Zeit knapp wird.
import { ladePhysik, PHYSIK_VERSION } from './physik-bundle.js';

export { PHYSIK_VERSION };

type Physik = {
  replayHole: (i: number, seed: number, log: unknown) => { strokes?: number; err?: string; hole?: number; at?: number };
  HOLES: { par: number }[];
};

// Eine Instanz je Server-Prozess: aufgebaute Bahnen bleiben zwischen Aufrufen erhalten
let physik: Physik | null = null;
function holePhysik(): Physik {
  if (!physik) physik = ladePhysik() as Physik;
  return physik;
}

export type Etappe = {
  loch_schlaege: number[];   // alle bisher geprüften Löcher
  fehler: string | null;     // gesetzt = Runde ungültig
  fertig: boolean;
  birdies: number;           // Löcher mit Birdie oder besser (nur wenn fertig)
  ueber_par: number;         // Löcher über Par (nur wenn fertig)
};

// Grobe Prüfung der Form, bevor gerechnet wird (Inhalt prüft replayHole)
export function eingabenOk(e: unknown): boolean {
  if (!Array.isArray(e) || e.length !== 18) return false;
  let n = 0;
  for (const loch of e) {
    if (!Array.isArray(loch) || loch.length < 1 || loch.length > 40) return false;
    for (const x of loch) if (x === null || typeof x !== 'object' || Array.isArray(x)) return false;
    n += loch.length;
  }
  return n <= 400;
}

export function pruefeEtappe(startwert: number, eingaben: unknown[], bisher: number[], budgetMs = 700): Etappe {
  const P = holePhysik();
  const ls = bisher.slice();
  const t0 = performance.now();
  while (ls.length < 18) {
    const i = ls.length;
    const r = P.replayHole(i, startwert, eingaben[i]);
    if (r.err || typeof r.strokes !== 'number') {
      return { loch_schlaege: ls, fehler: `Loch ${i + 1}: ${r.err ?? 'Fehler'} (Eingabe ${r.at ?? '?'})`, fertig: false, birdies: 0, ueber_par: 0 };
    }
    ls.push(r.strokes);
    if (performance.now() - t0 > budgetMs) break;
  }
  const fertig = ls.length === 18;
  let birdies = 0, ueber_par = 0;
  if (fertig) ls.forEach((s, i) => { const par = P.HOLES[i].par; if (s < par) birdies++; else if (s > par) ueber_par++; });
  return { loch_schlaege: ls, fehler: null, fertig, birdies, ueber_par };
}
