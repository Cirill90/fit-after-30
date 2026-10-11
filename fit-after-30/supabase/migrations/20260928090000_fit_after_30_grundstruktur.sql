-- Fit After 30: Grundstruktur. Jede Tabelle mit Row Level Security; Nutzer sehen nur eigene Daten.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- updated_at automatisch setzen
create or replace function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- Profil (entspricht state.profile in der App)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '' check (char_length(name) <= 80),
  gender text check (gender in ('', 'weiblich', 'männlich', 'divers')),
  birth_year smallint check (birth_year between 1900 and 2100),
  height_cm smallint check (height_cm between 100 and 250),
  target_weight_kg numeric(5,1) check (target_weight_kg between 30 and 300),
  goal text check (char_length(goal) <= 60),
  level text check (char_length(level) <= 30),
  minutes smallint check (minutes between 1 and 180),
  weekly smallint check (weekly between 1 and 14),
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'Persönliche Angaben aus dem App-Profil. Eine Zeile pro Konto.';
create trigger profiles_touch before update on public.profiles for each row execute function private.touch_updated_at();
alter table public.profiles enable row level security;
create policy "Profil lesen" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Profil anlegen" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Profil ändern" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Beim Registrieren automatisch ein Profil anlegen (Name aus den Anmeldedaten)
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', ''), 80))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

-- ---------- Trainingsverlauf (entspricht state.history)
create table public.workout_history (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id bigint not null,              -- ID aus der App (Date.now()), verhindert Doppelte beim Abgleich
  trained_on date not null,
  title text not null check (char_length(title) <= 120),
  workout_id text,
  seconds integer not null default 0 check (seconds between 0 and 86400),
  completed smallint not null default 0 check (completed between 0 and 500),
  details jsonb,                          -- vorbereitet: Gewichte und Wiederholungen je Übung
  created_at timestamptz not null default now(),
  unique (user_id, client_id)
);
create index workout_history_user_date on public.workout_history (user_id, trained_on desc);
alter table public.workout_history enable row level security;
create policy "Verlauf lesen" on public.workout_history for select to authenticated using ((select auth.uid()) = user_id);
create policy "Verlauf anlegen" on public.workout_history for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Verlauf ändern" on public.workout_history for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Verlauf löschen" on public.workout_history for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------- Körpergewicht (entspricht state.weights), ein Eintrag pro Tag
create table public.weight_entries (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  measured_on date not null,
  weight_kg numeric(5,1) not null check (weight_kg between 20 and 400),
  created_at timestamptz not null default now(),
  unique (user_id, measured_on)
);
alter table public.weight_entries enable row level security;
create policy "Gewicht lesen" on public.weight_entries for select to authenticated using ((select auth.uid()) = user_id);
create policy "Gewicht anlegen" on public.weight_entries for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Gewicht ändern" on public.weight_entries for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Gewicht löschen" on public.weight_entries for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------- Google-Play-Käufe: nur die Edge Functions (service_role) schreiben, Nutzer lesen eigene
create table public.play_purchases (
  purchase_token text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('subscription', 'one_time')),
  product_id text not null,
  base_plan_id text,
  order_id text,
  state text not null,                    -- z. B. ACTIVE, IN_GRACE_PERIOD, CANCELED, EXPIRED, PURCHASED, REFUNDED
  entitles boolean not null default false,
  expires_at timestamptz,                 -- nur Abos
  auto_renewing boolean,
  acknowledged boolean not null default false,
  test_purchase boolean not null default false,
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index play_purchases_user on public.play_purchases (user_id);
create trigger play_purchases_touch before update on public.play_purchases for each row execute function private.touch_updated_at();
alter table public.play_purchases enable row level security;
create policy "Käufe lesen" on public.play_purchases for select to authenticated using ((select auth.uid()) = user_id);

-- ---------- Plus-Berechtigung pro Konto (wird aus play_purchases berechnet)
create table public.entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  active boolean not null default false,
  plan text check (plan in ('monthly', 'yearly', 'lifetime', 'subscription')),
  expires_at timestamptz,                 -- null bei Lifetime
  purchase_token text references public.play_purchases(purchase_token) on delete set null,
  updated_at timestamptz not null default now()
);
create trigger entitlements_touch before update on public.entitlements for each row execute function private.touch_updated_at();
alter table public.entitlements enable row level security;
create policy "Berechtigung lesen" on public.entitlements for select to authenticated using ((select auth.uid()) = user_id);

-- Berechtigung neu berechnen: Lifetime schlägt Abo, sonst das am längsten laufende aktive Abo
create or replace function private.refresh_entitlement(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare best record;
begin
  select p.purchase_token, p.kind, p.base_plan_id, p.expires_at into best
  from public.play_purchases p
  where p.user_id = p_user and p.entitles
    and (p.kind = 'one_time' or p.expires_at is null or p.expires_at > now())
  order by (p.kind = 'one_time') desc, p.expires_at desc nulls first
  limit 1;
  insert into public.entitlements as e (user_id, active, plan, expires_at, purchase_token)
  values (p_user, best.purchase_token is not null,
          case when best.purchase_token is null then null
               when best.kind = 'one_time' then 'lifetime'
               when best.base_plan_id in ('monthly', 'yearly') then best.base_plan_id
               else 'subscription' end,
          case when best.kind = 'one_time' then null else best.expires_at end,
          best.purchase_token)
  on conflict (user_id) do update set active = excluded.active, plan = excluded.plan,
    expires_at = excluded.expires_at, purchase_token = excluded.purchase_token;
end $$;
revoke all on function private.refresh_entitlement(uuid) from public, anon, authenticated;
grant usage on schema private to service_role;
grant execute on function private.refresh_entitlement(uuid) to service_role;

-- Öffentlich aufrufbarer Wrapper nur für service_role (Edge Functions nutzen PostgREST/RPC)
create or replace function public.refresh_entitlement(p_user uuid) returns void
language sql security definer set search_path = '' as $$ select private.refresh_entitlement(p_user) $$;
revoke all on function public.refresh_entitlement(uuid) from public, anon, authenticated;
grant execute on function public.refresh_entitlement(uuid) to service_role;
