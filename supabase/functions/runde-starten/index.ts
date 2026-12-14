// Server-Funktion „Runde starten“ (Ranglisten-Runde)
// Aufruf aus dem Spiel: POST { version }  mit der Anmeldung des Spielers (Authorization: Bearer …)
// Antwort: { id, startwert, uebrig }  oder  { pruefen: id }  (abgegebene Runde erst fertig prüfen)
//          oder { fehler: 'veraltet' | 'kein_name' | 'gesperrt' | 'limit' | 'anmelden' | 'server' }
import { dienst, rpc } from '../_shared/allgemein.ts';
import { PHYSIK_VERSION } from '../_shared/pruefung.ts';

Deno.serve(dienst(async ({ db, spieler, body }) => {
  // Spiel und Server müssen denselben Stand von Physik und Bahnen haben, sonst passt das Nachrechnen nicht.
  // Kein Versuch wird verbraucht – das Spiel bittet ums Neuladen.
  if (body.version !== PHYSIK_VERSION) return { fehler: 'veraltet', version: PHYSIK_VERSION };
  const startwert = crypto.getRandomValues(new Uint32Array(1))[0];
  return await rpc(db, 'server_runde_starten', { p_spieler: spieler, p_startwert: startwert, p_physik: PHYSIK_VERSION });
}));
