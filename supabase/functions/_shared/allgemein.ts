// Gemeinsames für die Server-Funktionen: Zugriff aus dem Spiel (CORS), Antworten, Anmeldung prüfen.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

// Nur das Spiel auf GitHub Pages und lokale Tests am Laptop dürfen aufrufen
const ERLAUBT = [/^https:\/\/regge1\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];

function corsKoepfe(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') ?? '';
  return {
    'Access-Control-Allow-Origin': ERLAUBT.some(r => r.test(origin)) ? origin : 'https://regge1.github.io',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}

export function antwort(req: Request, daten: unknown, status = 200): Response {
  return new Response(JSON.stringify(daten), { status, headers: { ...corsKoepfe(req), 'Content-Type': 'application/json' } });
}

// Server-Zugang mit dem geheimen Schlüssel (stellt Supabase der Funktion selbst bereit, steht nirgends im Code)
export function adminClient(): SupabaseClient {
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Rahmen jeder Funktion: CORS-Vorabfrage, nur POST, angemeldeter Spieler, JSON-Inhalt, Fehler abfangen
export function dienst(arbeit: (ctx: { req: Request; db: SupabaseClient; spieler: string; body: Record<string, unknown> }) => Promise<unknown>) {
  return async (req: Request): Promise<Response> => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsKoepfe(req) });
    if (req.method !== 'POST') return antwort(req, { fehler: 'methode' }, 405);
    try {
      const jwt = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
      const db = adminClient();
      const { data, error } = jwt ? await db.auth.getUser(jwt) : { data: null, error: true };
      if (error || !data?.user || data.user.is_anonymous) return antwort(req, { fehler: 'anmelden' }, 401);
      let body: Record<string, unknown> = {};
      try { body = await req.json(); } catch { /* leerer Inhalt */ }
      if (body === null || typeof body !== 'object' || Array.isArray(body)) body = {};
      return antwort(req, await arbeit({ req, db, spieler: data.user.id, body }));
    } catch (e) {
      console.error(e);
      return antwort(req, { fehler: 'server' }, 500);
    }
  };
}

// Aufruf einer SQL-Funktion; Datenbankfehler werden als Ausnahme weitergereicht
export async function rpc(db: SupabaseClient, name: string, args: Record<string, unknown>): Promise<Record<string, unknown>> {
  const { data, error } = await db.rpc(name, args);
  if (error) throw new Error(name + ': ' + error.message);
  return data as Record<string, unknown>;
}
