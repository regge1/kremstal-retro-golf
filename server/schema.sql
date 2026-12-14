-- =====================================================================
-- GC Kremstal Golf – Datenbank der geschützten Rangliste (Supabase)
-- Einmal im Supabase-Dashboard unter SQL Editor → New query einfügen und
-- mit „Run“ ausführen. Lässt sich gefahrlos erneut ausführen.
--
-- Grundsatz: Das Spiel (Browser) darf Runden nur LESEN. Anlegen und Werten
-- machen ausschließlich die Server-Funktionen (Edge Functions „runde-starten“
-- und „runde-abgeben“) mit dem geheimen Schlüssel – sie vergeben den Startwert
-- und rechnen die Runde mit physik.js nach. Ein eingetippter Score zählt nie.
-- =====================================================================

-- ---------- Spieler: frei gewählter Spielername ----------
create table if not exists public.spieler (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text not null,
  gesperrt    boolean not null default false,   -- nur im Dashboard setzen (Missbrauch)
  angelegt    timestamptz not null default now(),
  constraint name_format check (name ~ '^[A-Za-z0-9ÄÖÜäöüß][A-Za-z0-9ÄÖÜäöüß ._-]{1,14}[A-Za-z0-9ÄÖÜäöüß.]$')
);
-- Spielername eindeutig, Groß-/Kleinschreibung egal
create unique index if not exists spieler_name_eindeutig on public.spieler (lower(name));

-- ---------- Runden ----------
create table if not exists public.runden (
  id            bigint generated always as identity primary key,
  spieler_id    uuid not null references public.spieler(id) on delete cascade,
  startwert     bigint not null check (startwert between 0 and 4294967295),
  status        text not null default 'offen'
                check (status in ('offen','gewertet','abgelehnt','aufgegeben')),
  begonnen      timestamptz not null default now(),
  beendet       timestamptz,
  schlaege      int,                -- vom Server nachgerechnet
  loch_schlaege smallint[],         -- 18 Werte, vom Server nachgerechnet
  birdies       smallint check (birdies between 0 and 18),     -- Löcher mit Birdie oder besser (Server)
  ueber_par     smallint check (ueber_par between 0 and 18),   -- Löcher über Par (Server)
  eingaben      jsonb,              -- roundLog aus dem Spiel
  grund         text,               -- bei „abgelehnt“: warum
  physik        text,               -- Version von physik.js, mit der gerechnet wurde
  versteckt     boolean not null default false   -- nur im Dashboard setzen: aus der Rangliste nehmen
);
-- Pro Spieler höchstens eine offene Runde
create unique index if not exists runden_eine_offene on public.runden (spieler_id) where status = 'offen';
-- Falls die Tabelle schon ohne diese Spalten angelegt wurde
alter table public.runden add column if not exists birdies   smallint check (birdies between 0 and 18);
alter table public.runden add column if not exists ueber_par smallint check (ueber_par between 0 and 18);
create index if not exists runden_wertung on public.runden (status, beendet);

-- ---------- Zugriffsregeln (Row Level Security) ----------
alter table public.spieler enable row level security;
alter table public.runden  enable row level security;

-- Spieler: eigenen Eintrag lesen, anlegen und den Namen ändern
drop policy if exists "eigener Spieler lesen"   on public.spieler;
drop policy if exists "eigener Spieler anlegen" on public.spieler;
drop policy if exists "eigenen Namen ändern"    on public.spieler;
create policy "eigener Spieler lesen"   on public.spieler for select to authenticated using (id = auth.uid());
create policy "eigener Spieler anlegen" on public.spieler for insert to authenticated with check (id = auth.uid() and gesperrt = false);
create policy "eigenen Namen ändern"    on public.spieler for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- „gesperrt“ darf der Spieler selbst nicht ändern
revoke update on public.spieler from authenticated, anon;
grant  select, insert on public.spieler to authenticated;
grant  update (name)  on public.spieler to authenticated;
revoke all on public.spieler from anon;

-- Runden: nur die eigenen lesen; schreiben nur der Server (keine Regel = verboten)
drop policy if exists "eigene Runden lesen" on public.runden;
create policy "eigene Runden lesen" on public.runden for select to authenticated using (spieler_id = auth.uid());
revoke all on public.runden from anon, authenticated;
grant  select (id, startwert, status, begonnen, beendet, schlaege, loch_schlaege, birdies, ueber_par, grund) on public.runden to authenticated;

-- ---------- Rangliste (für alle lesbar, auch ohne Anmeldung) ----------
-- Gewertet wird die beste Runde je Spieler: WOCHE = Kalenderwoche Montag–Sonntag
-- (österreichische Zeit), GESAMT = seit Beginn.
-- Reihenfolge: 1. weniger Schläge, 2. mehr Löcher mit Birdie oder besser, 3. weniger Löcher über Par.
-- Ist auch das gleich, teilen sich die Spieler den Platz (bei der Anzeige steht vorne, wer früher fertig war).
-- Nur Spielername, Schläge und Datum werden herausgegeben – keine E-Mail-Adressen.
drop function if exists public.rangliste(text, int);
create or replace function public.rangliste(art text default 'woche', anzahl int default 100)
returns table (platz bigint, name text, schlaege int, zu_par int, birdies smallint, ueber_par smallint, datum timestamptz)
language sql stable security definer set search_path = ''
as $$
  with gueltig as (
    select r.spieler_id, r.schlaege, r.birdies, r.ueber_par, r.beendet
    from public.runden r
    join public.spieler s on s.id = r.spieler_id
    where r.status = 'gewertet' and not r.versteckt and not s.gesperrt
      and (art <> 'woche' or r.beendet >= (date_trunc('week', now() at time zone 'Europe/Vienna') at time zone 'Europe/Vienna'))
  ), beste as (
    select distinct on (spieler_id) spieler_id, schlaege, birdies, ueber_par, beendet
    from gueltig order by spieler_id, schlaege, birdies desc, ueber_par, beendet
  )
  select rank() over (order by b.schlaege, b.birdies desc, b.ueber_par),
         s.name, b.schlaege, b.schlaege - 72, b.birdies, b.ueber_par, b.beendet
  from beste b join public.spieler s on s.id = b.spieler_id
  order by b.schlaege, b.birdies desc, b.ueber_par, b.beendet
  limit least(greatest(anzahl, 1), 500);
$$;
revoke all on function public.rangliste(text, int) from public;
grant execute on function public.rangliste(text, int) to anon, authenticated;

-- Ist ein Spielername noch frei? (für die Anmeldung im Spiel)
create or replace function public.name_frei(wunsch text)
returns boolean language sql stable security definer set search_path = ''
as $$ select not exists (select 1 from public.spieler where lower(name) = lower(trim(wunsch)) and id is distinct from auth.uid()); $$;
revoke all on function public.name_frei(text) from public;
grant execute on function public.name_frei(text) to authenticated;
