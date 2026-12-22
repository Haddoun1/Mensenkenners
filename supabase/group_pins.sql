-- Pincode per groep: een deelnemer kan zich alleen bij een groep aansluiten met de pincode van die groep.
-- De hoofdadmin stelt de pincode in het adminpaneel in (bij het aanmaken van een groep, of later wijzigen).
-- Een groep zonder pincode is dicht: daar kan niemand zich bij aansluiten tot er een pincode is.
--
-- Voer dit uit NA supabase/groups.sql.
-- Uitvoeren in Supabase: SQL Editor > New query > dit hele bestand plakken > Run.
-- Het script kan veilig opnieuw worden uitgevoerd.
--
-- LET OP: dit script vervangt set_my_group(uuid) door set_my_group(uuid, text). Zet de nieuwe versie
-- van de site (met het pincodeveld bij registreren) live rond hetzelfde moment, anders lukt het
-- opslaan van de groep na het registreren niet.


-- 1. Kolom voor de pincode: precies 4 cijfers, of leeg (nog geen pincode ingesteld).
alter table public.groups
  add column if not exists pin text;

alter table public.groups
  drop constraint if exists groups_pin_check;

alter table public.groups
  add constraint groups_pin_check check (pin is null or pin ~ '^[0-9]{4}$');


-- 2. De pincode is geheim. Iedereen mag de groepsnamen lezen (nodig voor de keuzelijst bij registreren),
--    maar niet de pincode. RLS werkt per rij, niet per kolom; daarom regelen we dit met kolomrechten:
--    lezen mag alleen nog voor id, name en created_at. Toevoegen, wijzigen en verwijderen blijven via
--    de RLS-regel "Hoofdadmin beheert groepen" (supabase/groups.sql) alleen voor de hoofdadmin.
revoke select on public.groups from anon, authenticated;
grant select (id, name, created_at) on public.groups to anon, authenticated;


-- 3. Pincodes voor het adminpaneel. Alleen de hoofdadmin krijgt ze terug; voor iedereen anders is de lijst leeg.
--    "security definer": de functie mag de kolom pin lezen, ook al mag de aanroeper dat zelf niet.
--    Het adminpaneel roept dit aan met supabase.rpc("group_pins") (src/pages/admin/index.astro).
drop function if exists public.group_pins();

create function public.group_pins()
returns table (id uuid, pin text)
language sql
stable
security definer
set search_path = public
as $$
  select g.id, g.pin
  from public.groups g
  where public.is_superadmin();
$$;

revoke all on function public.group_pins() from public, anon;
grant execute on function public.group_pins() to authenticated;


-- 4. Pincode controleren bij het registreren, vóórdat het account wordt aangemaakt.
--    Zo krijgt de deelnemer meteen een melding als de pincode niet klopt.
--    Geeft terug: 'ok', 'wrong' (pincode klopt niet / onbekende groep) of 'no_pin' (groep heeft nog geen pincode).
--    Mag ook zonder account (anon), want bij het registreren ben je nog niet ingelogd.
--    De echte controle gebeurt in set_my_group hieronder; deze functie is alleen voor de melding.
create or replace function public.check_group_pin(group_id uuid, group_pin text)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case
    when g.id is null then 'wrong'
    when g.pin is null then 'no_pin'
    when g.pin = group_pin then 'ok'
    else 'wrong'
  end
  from (select 1) as dummy
  left join public.groups g on g.id = check_group_pin.group_id;
$$;

revoke all on function public.check_group_pin(uuid, text) from public;
grant execute on function public.check_group_pin(uuid, text) to anon, authenticated;


-- 5. Groep kiezen, nu met pincode. Vervangt set_my_group(uuid) uit supabase/groups.sql.
--    De oude versie zonder pincode gaat weg, anders kon je de pincode omzeilen door die aan te roepen.
drop function if exists public.set_my_group(uuid);

create or replace function public.set_my_group(new_group uuid, group_pin text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  correct_pin text;
begin
  if auth.uid() is null then
    raise exception 'Niet ingelogd';
  end if;

  select pin into correct_pin from public.groups where id = new_group;

  if not found then
    raise exception 'Onbekende groep';
  end if;

  if correct_pin is null then
    raise exception 'Deze groep heeft nog geen pincode';
  end if;

  if group_pin is distinct from correct_pin then
    raise exception 'Onjuiste pincode';
  end if;

  -- Admins kiezen niet zelf een groep: de hoofdadmin koppelt admins aan een groep.
  if exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'superadmin')) then
    raise exception 'Admins krijgen hun groep van de hoofdadmin';
  end if;

  -- Alleen als het profiel nog geen groep heeft; daarna wijzigt alleen de hoofdadmin de groep.
  update public.profiles
  set group_id = new_group
  where id = auth.uid() and group_id is null;

  if not found and not exists (select 1 from public.profiles where id = auth.uid()) then
    raise exception 'Geen profiel gevonden';
  end if;
end;
$$;

revoke all on function public.set_my_group(uuid, text) from public, anon;
grant execute on function public.set_my_group(uuid, text) to authenticated;


-- 6. Controle: welke groepen hebben nog geen pincode? Stel die in via het adminpaneel (Groepen).
select name as "Groep zonder pincode"
from public.groups
where pin is null
order by name;
