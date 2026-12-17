-- Bewaartermijn: gegevens blijven bewaard zolang het account bestaat (zie de privacyverklaring).
-- Wordt een account verwijderd (Supabase: Authentication > Users > Delete user), dan wist dit script
-- automatisch ook het profiel, de voortgang en de antwoorden van die gebruiker.
--
-- Uitvoeren in Supabase: SQL Editor > New query > dit hele bestand plakken > Run.
-- Het script kan veilig opnieuw worden uitgevoerd.
--
-- LET OP: verwijder een account altijd via Authentication > Users, niet alleen de rij in profiles.
-- Zonder het account in auth.users kan iemand anders gewoon blijven inloggen.

-- Triggerfunctie: draait automatisch vlak voordat een rij uit auth.users wordt verwijderd.
-- "old" is die rij, dus old.id is het id van het account dat verdwijnt.
-- "security definer": de functie draait met de rechten van de maker, zodat RLS het opruimen niet tegenhoudt.
-- "set search_path = public": de tabelnamen wijzen altijd naar het schema public (een vaste, veilige
-- instelling voor security definer-functies).
create or replace function public.delete_user_data()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Eerst de gegevens, dan het profiel. "before delete", zodat een verwijzing van
  -- profiles naar auth.users het verwijderen van het account niet blokkeert.
  -- (::text zodat het werkt of user_id nu uuid of text is.)
  delete from public.course_progress where user_id::text = old.id::text;
  delete from public.course_answers where user_id::text = old.id::text;
  delete from public.profiles where id::text = old.id::text;
  return old;
end;
$$;

-- De functie is alleen bedoeld voor de trigger hieronder. Voor de zekerheid krijgen bezoekers (anon) en
-- ingelogde gebruikers (authenticated) geen rechten op deze functie.
revoke all on function public.delete_user_data() from public, anon, authenticated;

-- De trigger koppelt de functie aan auth.users. Eerst de oude weghalen, zodat het script opnieuw kan draaien.
drop trigger if exists on_auth_user_deleted on auth.users;

create trigger on_auth_user_deleted
  before delete on auth.users
  for each row execute function public.delete_user_data();
