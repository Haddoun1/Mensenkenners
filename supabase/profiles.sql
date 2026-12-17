-- Basistabellen profiles en course_progress, plus de trigger die bij registratie een profiel aanmaakt.
--
-- Waarom dit bestand: de andere scripts (security_rls.sql, groups.sql) gaan ervan uit dat deze tabellen
-- en de trigger al bestaan, maar ze stonden nergens in de repo. Zonder profiel-rij werkt het kiezen van
-- een groep niet (set_my_group geeft "Geen profiel gevonden") en kan niemand admin worden.
--
-- Veilig op een bestaande database: "if not exists" en "on conflict do nothing" laten bestaande tabellen
-- en rijen ongemoeid. Bestaat er al een eigen trigger voor nieuwe profielen, dan is deze er een extra;
-- dat kan geen kwaad, want een tweede insert voor hetzelfde id wordt overgeslagen.
--
-- Volgorde: dit bestand eerst, dan course_answers.sql, security_rls.sql, groups.sql, feedback_contact.sql
-- en delete_user_data.sql.
-- Uitvoeren in Supabase: SQL Editor > New query > dit hele bestand plakken > Run.


-- 1. Profielen: één rij per account, met rol en (later, via groups.sql) groep.
--    role: 'user' (deelnemer), 'admin' of 'superadmin' (zie groups.sql).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  role text not null default 'user',
  created_at timestamptz not null default now()
);


-- 2. Voortgang: één rij per bezochte stap (zie src/pages/api/track-step.js).
--    "Opnieuw starten" voegt een rij met step_id 'reset' toe (zie src/pages/api/get-progress.js).
create table if not exists public.course_progress (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  step_id text not null,
  category text not null,
  current_url text,
  started_at timestamptz,
  ended_at timestamptz,
  duration_seconds integer not null default 0,
  created_at timestamptz not null default now(),
  -- Oude kolommen: de site vult ze niet meer (zie stap 7 van security_rls.sql, dat ze leegmaakt).
  name text,
  email text
);


-- 3. Bij elke nieuwe registratie automatisch een profiel aanmaken.
--    "security definer": de functie draait met de rechten van de eigenaar, want de nieuwe gebruiker
--    mag zelf geen rijen in profiles toevoegen (daar is geen insert-policy voor, zie security_rls.sql).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Alleen de trigger roept deze functie aan, niet de website.
revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- 4. Accounts die al bestonden maar nog geen profiel hebben, er alsnog een geven.
insert into public.profiles (id, email)
select u.id, u.email
from auth.users u
-- ::text zodat dit werkt of profiles.id nu uuid of text is (zoals in de andere scripts).
where not exists (select 1 from public.profiles p where p.id::text = u.id::text)
on conflict (id) do nothing;
