// Packt bahnen.js, bahnen-edits.js und physik.js für die Server-Funktionen zu einem Modul zusammen:
//   node server/physik-bundle.mjs   →   supabase/functions/_shared/physik-bundle.js (wird nicht eingecheckt)
// Läuft automatisch in der GitHub Action vor dem Hochladen zu Supabase, damit der Server immer
// genau mit dem Stand von main rechnet. Die Version ergibt sich aus den ?v=-Nummern in index.html –
// das Spiel schickt dieselbe Version mit, bei Abweichung wird keine Runde gestartet.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATEIEN = ['bahnen.js', 'bahnen-edits.js', 'physik.js'];
const html = readFileSync(join(ROOT, 'index.html'), 'utf8');

// Version = ?v= der drei Skripte, z. B. "3.3.5" (muss zu physikVersion() in index.html passen)
const version = DATEIEN.map(f => {
  const m = html.match(new RegExp('<script src="' + f.replace(/[.]/g, '\\.') + '\\?v=(\\d+)"'));
  if (!m) throw new Error('Keine ?v=-Nummer für ' + f + ' in index.html gefunden');
  return m[1];
}).join('.');

const quellen = DATEIEN.map(f => '// ---------- ' + f + ' ----------\n' + readFileSync(join(ROOT, f), 'utf8'));

// Der Code wird in eine Funktion eingebettet: jeder Aufruf von ladePhysik() ergibt eine eigene Instanz
// (globale Variablen des Spiels werden zu lokalen). Modul-Code ist strikt – dass physik.js strikt genauso
// rechnet, prüft server/test-physik.mjs. localStorage/sessionStorage sind ausgeblendet: offizielle Bahnen,
// Standardwerte (TUNE_DEF).
const einzug = t => t.replace(/^(?=.)/gm, '  ');
const ausgabe = '// AUTOMATISCH ERZEUGT von server/physik-bundle.mjs – nicht bearbeiten, nicht einchecken.\n'
  + 'export const PHYSIK_VERSION = ' + JSON.stringify(version) + ';\n'
  + 'export function ladePhysik() {\n'
  + '  const localStorage = undefined, sessionStorage = undefined;\n'
  + einzug(quellen.join('\n;\n')) + '\n'
  + '  for (const d of TUNE_DEF) TUNE[d.k] = d.d;\n'
  + '  applyTunePhys();\n'
  + '  return { replayHole, HOLES, MAX_STROKES };\n'
  + '}\n';

const ziel = join(ROOT, 'supabase', 'functions', '_shared', 'physik-bundle.js');
mkdirSync(dirname(ziel), { recursive: true });
writeFileSync(ziel, ausgabe);
console.log('Physik-Bundle geschrieben:', ziel, '– Version', version);
