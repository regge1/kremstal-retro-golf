// Server-Funktion „Runde abgeben“ (Ranglisten-Runde) – rechnet in Etappen nach
// Aufruf aus dem Spiel: POST { id, eingaben, schlaege }  (eingaben = roundLog, schlaege = Score laut Spiel)
// Das Spiel ruft so lange erneut auf, wie status 'pruefen' zurückkommt („Runde wird geprüft … 6/18“).
// Antwort: { status: 'pruefen' | 'gewertet' | 'abgelehnt' | 'aufgegeben', geprueft, schlaege, grund }
//          oder { fehler: 'aktualisiert' (Versuch zurück) | 'eingaben' | 'unbekannt' | 'stand' | 'anmelden' | 'server' }
import { dienst, rpc } from '../_shared/allgemein.ts';
import { eingabenOk, pruefeEtappe, PHYSIK_VERSION } from '../_shared/pruefung.ts';

Deno.serve(dienst(async ({ db, spieler, body }) => {
  const id = Number(body.id);
  if (!Number.isSafeInteger(id) || id <= 0) return { fehler: 'unbekannt' };
  const eingaben = eingabenOk(body.eingaben) ? body.eingaben : null;
  const spielSchlaege = Number.isInteger(body.schlaege) ? body.schlaege : null;

  // Abgeben (beim ersten Aufruf) bzw. Stand holen
  const r = await rpc(db, 'server_runde_abgeben', {
    p_spieler: spieler, p_id: id, p_eingaben: eingaben, p_spiel_schlaege: spielSchlaege, p_physik: PHYSIK_VERSION,
  });
  if (r.status !== 'pruefen') return r;

  // Nächste Etappe nachrechnen und speichern
  const bisher = (r.loch_schlaege as number[]) ?? [];
  const e = pruefeEtappe(Number(r.startwert), r.eingaben as unknown[], bisher);
  return await rpc(db, 'server_runde_pruefung', {
    p_id: id, p_vorher: bisher.length, p_loch_schlaege: e.loch_schlaege,
    p_birdies: e.birdies, p_ueber_par: e.ueber_par, p_fehler: e.fehler,
  });
}));
