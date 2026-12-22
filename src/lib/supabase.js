// De Supabase client voor in de browser: inloggen, registreren en lezen/schrijven in de database.
// Gebruikt door bijna alle pagina's en componenten met een <script> (login, registratie, dashboard, profiel,
// cursuspagina's, Header, Questionnav, Layout-onboarding). Voor de server (adminpaneel) zie supabaseServer.ts.
import { createClient } from "@supabase/supabase-js";

// PUBLIC_-variabelen uit .env komen in de code voor de browser terecht. Dat mag: de anon key is openbaar.
// De beveiliging zit in de RLS-regels in de database (zie supabase/security_rls.sql), niet in deze sleutel.
// Zet hier dus nooit de service role key neer.
const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
const supabaseKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Headers voor de eigen API-routes (/api/track-step, /api/get-progress).
// Het toegangstoken laat de server zien wie er is ingelogd; zonder token weigert de server het verzoek.
// Niet ingelogd? Dan ontbreekt de Authorization-header en krijg je alleen Content-Type terug.
/** @returns {Promise<Record<string, string>>} Headers om mee te geven aan fetch(). */
export async function authHeaders() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return {
    "Content-Type": "application/json",
    ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
  };
}

// Bron: https://chatgpt.com/c/6a195d63-9e38-83eb-a00b-9b631d2b3a69