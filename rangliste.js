/* =====================================================================
   GC KREMSTAL GOLF  –  Anbindung an den Ranglisten-Server (Supabase)
   Anmeldung per E-Mail-Code, Spielername, Runde starten/abgeben, Rangliste laden.
   Ohne Oberfläche – die Bildschirme macht index.html.
   Die Supabase-Bibliothek liegt in lib/ und wird erst geladen, wenn sie gebraucht wird
   (wer nur trainiert, lädt sie nie).
   URL und „Publishable key“ sind öffentlich; geschützt wird über die Zugriffsregeln der Datenbank.
   ===================================================================== */
const Online = (() => {
  const URL = 'https://vvcuctsrkfycnvvqklcy.supabase.co';
  const KEY = 'sb_publishable_9yhZLkZT6tO86_xrZGj3aw_AFeMDwxq';
  const LIB = 'lib/supabase-js-2.120.0.js';
  const ABGABE = 'kpg_abgabe';   // noch nicht fertig abgegebene Ranglisten-Runde (bei fehlendem Netz)

  let sb = null, laden = null;
  function client() {
    if (sb) return Promise.resolve(sb);
    if (!laden) laden = new Promise((ok, fehler) => {
      const s = document.createElement('script');
      s.src = LIB;
      s.onload = () => {
        sb = window.supabase.createClient(URL, KEY, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'kpg_anmeldung' },
        });
        ok(sb);
      };
      s.onerror = () => { laden = null; s.remove(); fehler(new Error('netz')); };
      document.head.appendChild(s);
    });
    return laden;
  }
  const pruefe = ({ data, error }) => { if (error) throw error; return data; };

  // Stand von Physik und Bahnen = ?v= der drei Skripte (muss zur Version des Servers passen)
  function version() {
    const v = {};
    for (const s of document.scripts) {
      const m = (s.getAttribute('src') || '').match(/^(bahnen|bahnen-edits|physik)\.js\?v=(\d+)/);
      if (m) v[m[1]] = m[2];
    }
    return [v.bahnen, v['bahnen-edits'], v.physik].join('.');
  }

  // ---------- Anmeldung ----------
  async function nutzer() {
    const c = await client();
    const { data } = await c.auth.getSession();
    return data.session ? data.session.user : null;
  }
  async function codeSenden(email) {
    const c = await client();
    pruefe(await c.auth.signInWithOtp({ email, options: { shouldCreateUser: true } }));
  }
  async function codePruefen(email, code) {
    const c = await client();
    pruefe(await c.auth.verifyOtp({ email, token: code, type: 'email' }));
  }
  async function abmelden() {
    const c = await client();
    await c.auth.signOut({ scope: 'local' });
  }

  // ---------- Spieler ----------
  const NAME_OK = /^[A-Za-z0-9ÄÖÜäöüß][A-Za-z0-9ÄÖÜäöüß ._-]{1,14}[A-Za-z0-9ÄÖÜäöüß.]$/;   // wie in server/schema.sql
  async function profil() {
    const u = await nutzer(); if (!u) return null;
    const c = await client();
    return pruefe(await c.from('spieler').select('name, gesperrt').eq('id', u.id).maybeSingle());
  }
  async function nameFrei(name) {
    const c = await client();
    return pruefe(await c.rpc('name_frei', { wunsch: name }));
  }
  // Ergebnis: 'ok' | 'vergeben' (Fehler 23505 = Name schon vorhanden)
  async function nameSpeichern(name) {
    const u = await nutzer(); if (!u) throw new Error('anmelden');
    const c = await client();
    const { error } = await c.from('spieler').insert({ id: u.id, name });
    if (error && error.code === '23505') return 'vergeben';
    if (error) throw error;
    return 'ok';
  }
  async function versucheUebrig() {
    const c = await client();
    return pruefe(await c.rpc('versuche_uebrig'));
  }

  // ---------- Rangliste (für alle lesbar) ----------
  async function rangliste(art) {
    const c = await client();
    return pruefe(await c.rpc('rangliste', { art, anzahl: 500 })) || [];
  }

  // ---------- Server-Funktionen ----------
  async function funktion(name, body) {
    const c = await client();
    const { data, error } = await c.functions.invoke(name, { body });
    if (!error) return data;
    // Antwort mit Fehlerstatus (z. B. 401 = nicht angemeldet): JSON auslesen
    try { const j = await error.context.json(); if (j && j.fehler) return j; } catch (e) { /* kein JSON */ }
    return { fehler: 'netz' };
  }
  const rundeStarten = () => funktion('runde-starten', { version: version() });

  // Abgabe merken, damit sie bei fehlendem Netz später nachgeholt werden kann
  function abgabeMerken(a) { try { localStorage.setItem(ABGABE, JSON.stringify(a)); } catch (e) { /* voll */ } }
  function offeneAbgabe() { try { return JSON.parse(localStorage.getItem(ABGABE) || 'null'); } catch (e) { return null; } }
  function abgabeErledigt() { try { localStorage.removeItem(ABGABE); } catch (e) { /* egal */ } }

  // Runde abgeben und prüfen lassen (mehrere Aufrufe, solange der Server 'pruefen' meldet).
  // fortschritt(n) meldet die geprüften Löcher. Ergebnis: Endzustand vom Server oder { fehler }.
  async function rundeAbgeben(a, fortschritt) {
    for (let n = 0; n < 40; n++) {
      const r = await funktion('runde-abgeben', { id: a.id, eingaben: a.eingaben, schlaege: a.schlaege });
      if (r && r.status === 'pruefen') { if (fortschritt) fortschritt(r.geprueft || 0); continue; }
      // endgültig: gewertet/abgelehnt/aufgegeben, oder die Runde gibt es nicht mehr (Update → Versuch zurück)
      if (r && (r.status || r.fehler === 'aktualisiert' || r.fehler === 'unbekannt')) abgabeErledigt();
      return r || { fehler: 'netz' };
    }
    return { fehler: 'netz' };
  }

  return { version, nutzer, codeSenden, codePruefen, abmelden, NAME_OK, profil, nameFrei, nameSpeichern,
           versucheUebrig, rangliste, rundeStarten, abgabeMerken, offeneAbgabe, rundeAbgeben };
})();
