-- Tabel voor de antwoorden die gebruikers in de modules invullen.
-- Eén rij per gebruiker, per module en per vraag. De rij wordt bijgewerkt als het antwoord verandert.
-- Uitvoeren in Supabase: SQL Editor > New query > dit bestand plakken > Run.
-- De website schrijft hier rechtstreeks in met de Supabase client (bijv. finishLogin.js voor de onboardingvragen).

-- Kolommen:
--   user_id     standaard de ingelogde gebruiker (auth.uid()). "on delete cascade": wordt het account
--               verwijderd, dan verdwijnen de antwoorden ook.
--   answer      het antwoord als JSON; bij de meeste vragen staat het in answer.values
--               (zie ook feedback_contact.sql en group_takeaways() in groups.sql).
--   primary key (user_id, category, question_id): per gebruiker maar één antwoord per vraag. Daardoor kan de
--               site "upsert" gebruiken: bestaat het antwoord al, dan wordt het bijgewerkt in plaats van dubbel opgeslagen.
create table if not exists public.course_answers (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category text not null,       -- bijvoorbeeld "module-1"
  question_id text not null,    -- id uit mensenkennersvragen.json, bijvoorbeeld "m1_q02_matching_gedrag_effect"
  answer jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, category, question_id)
);

-- Row Level Security: iedere gebruiker ziet en wijzigt alleen de eigen antwoorden.
-- Met RLS aan is alles verboden, behalve wat een policy hieronder toestaat.
-- "to authenticated": alleen voor ingelogde gebruikers; bezoekers zonder account (anon) mogen niets.
-- "using" bepaalt welke bestaande rijen je mag zien/wijzigen; "with check" bepaalt welke rijen je mag
-- wegschrijven. Zo kan niemand een antwoord opslaan onder de user_id van iemand anders.
-- Leesrecht voor admins staat in groups.sql (en eerder in security_rls.sql).
alter table public.course_answers enable row level security;

create policy "Eigen antwoorden lezen"
  on public.course_answers for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Eigen antwoorden toevoegen"
  on public.course_answers for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Eigen antwoorden bijwerken"
  on public.course_answers for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Eigen antwoorden verwijderen"
  on public.course_answers for delete
  to authenticated
  using (auth.uid() = user_id);
