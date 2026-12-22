import { supabase } from "./supabase";

// E-mailverificatie bij registreren. Werkt pas als "Confirm email" in Supabase aan staat
// (Authentication → Sign In / Providers → Email); staat die uit, dan logt registreren direct in.
// Gebruikt door de registratiepagina (onboarding/register.astro) en de loginpagina (onboarding/login.astro).
// Draait alleen in de browser: confirmRedirectUrl gebruikt window.location.

/**
 * Adres waar de link in de bevestigingsmail naartoe gaat: de loginpagina, met de bestemming
 * uit de onboarding erbij. Dit adres moet in Supabase bij de Redirect URLs staan.
 * ?bevestigd=1 laat de loginpagina weten dat iemand via de bevestigingsmail binnenkomt.
 * @param {string} [next] Pagina waar de gebruiker na het inloggen heen wil (komt in ?next=).
 * @returns {string} Volledig adres, bijv. "https://…/onboarding/login?bevestigd=1&next=…".
 */
export function confirmRedirectUrl(next) {
  const url = new URL("/onboarding/login", window.location.origin);
  url.searchParams.set("bevestigd", "1");
  if (next) url.searchParams.set("next", next);
  return url.toString();
}

/**
 * Stuurt de bevestigingsmail opnieuw. Geeft een foutmelding terug, of null als het gelukt is.
 * @param {string} email E-mailadres waarmee is geregistreerd.
 * @param {string} [next] Bestemming na het inloggen (zie confirmRedirectUrl).
 * @returns {Promise<string|null>} Foutmelding van Supabase, of null.
 */
export async function resendConfirmation(email, next) {
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: confirmRedirectUrl(next) },
  });
  return error ? error.message : null;
}

/**
 * Herkent de fout van Supabase als iemand inlogt voordat het e-mailadres is bevestigd.
 * Kijkt naar de foutcode, en als reserve naar de tekst van de melding (zonder code werkt het dan ook).
 * @param {{code?: string, message?: string}|null|undefined} error Fout uit supabase.auth.signInWithPassword.
 * @returns {boolean} true als het e-mailadres nog niet bevestigd is.
 */
export function isEmailNotConfirmed(error) {
  return error?.code === "email_not_confirmed" || /email not confirmed/i.test(error?.message || "");
}
