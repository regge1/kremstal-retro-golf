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
create index if not exists runden_woche on public.runden (spieler_id, begonnen);

-- ---------- Höchstens 3 Ranglisten-Runden pro Woche ----------
-- Woche = Montag 0:00 bis Sonntag 24:00 österreichische Zeit; es zählt der Beginn der Runde.
-- Jede begonnene Runde verbraucht einen Versuch, auch wenn sie aufgegeben oder abgelehnt wird.
create or replace function public.wochenbeginn(zeit timestamptz default now())
returns timestamptz language sql stable set search_path = ''
as $$ select date_trunc('week', zeit at time zone 'Europe/Vienna') at time zone 'Europe/Vienna' $$;

create or replace function public.runden_limit_pruefen()
returns trigger language plpgsql set search_path = ''
as $$
begin
  -- gleichzeitige Starts desselben Spielers nacheinander abarbeiten
  perform pg_advisory_xact_lock(hashtext(new.spieler_id::text));
  if (select count(*) from public.runden
      where spieler_id = new.spieler_id and begonnen >= public.wochenbeginn(new.begonnen)
        and begonnen < public.wochenbeginn(new.begonnen) + interval '7 days') >= 3 then
    raise exception 'Diese Woche sind schon 3 Ranglisten-Runden gespielt.' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists runden_limit on public.runden;
create trigger runden_limit before insert on public.runden
  for each row execute function public.runden_limit_pruefen();

-- ---------- Wochenende: Sonntag 24:00 ist Schluss ----------
-- Eine Runde muss in der Woche fertig werden, in der sie begonnen wurde. Wird sie erst danach
-- abgegeben, gilt sie als aufgegeben (der Versuch ist verbraucht) – das prüft die Datenbank selbst.
create or replace function public.runden_wochenende_pruefen()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if new.status = 'gewertet' and coalesce(new.beendet, now()) >= public.wochenbeginn(new.begonnen) + interval '7 days' then
    new.status := 'aufgegeben';
    new.grund  := 'Nicht bis Sonntag 24:00 fertig gespielt';
  end if;
  return new;
end $$;
drop trigger if exists runden_wochenende on public.runden;
create trigger runden_wochenende before insert or update on public.runden
  for each row execute function public.runden_wochenende_pruefen();

-- Offene Runden aus vergangenen Wochen als aufgegeben abschließen (ruft der Server bei jedem Start
-- und jeder Abgabe auf; die Rangliste zählt offene Runden ohnehin nie).
create or replace function public.alte_runden_aufgeben()
returns int language sql security definer set search_path = ''
as $$
  with x as (
    update public.runden set status = 'aufgegeben', beendet = now(), grund = 'Nicht bis Sonntag 24:00 fertig gespielt'
    where status = 'offen' and begonnen < public.wochenbeginn()
    returning 1)
  select count(*)::int from x;
$$;
revoke all on function public.alte_runden_aufgeben() from public, anon, authenticated;
grant execute on function public.alte_runden_aufgeben() to service_role;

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
-- (österreichische Zeit, maßgeblich ist der Beginn der Runde), GESAMT = seit Beginn.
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
      and (art <> 'woche' or r.begonnen >= public.wochenbeginn())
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

-- Wie viele Ranglisten-Runden hat der angemeldete Spieler diese Woche noch?
create or replace function public.versuche_uebrig()
returns int language sql stable security definer set search_path = ''
as $$ select greatest(0, 3 - count(*))::int from public.runden
      where spieler_id = auth.uid() and begonnen >= public.wochenbeginn(); $$;
revoke all on function public.versuche_uebrig() from public;
grant execute on function public.versuche_uebrig() to authenticated;
