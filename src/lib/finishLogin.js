// Alles wat moet gebeuren zodra iemand is ingelogd, daarna door naar de bestemming.
// Gebruikt door de loginpagina en de registratiepagina (na registreren ben je meteen ingelogd).
import { supabase, authHeaders } from "./supabase";
import { saveSignupGroup } from "./groups";

// Slaat onboardingstappen op die zijn doorlopen voordat de gebruiker inlogde
// (zie saveProgress in Layout-onboarding.astro).
// Elke stap gaat via /api/track-step met het toegangstoken (authHeaders), zodat de server weet van wie de stap is.
// Is localStorage kapot (geen geldige JSON), dan slaan we niets op in plaats van het inloggen te laten mislukken.
async function savePendingOnboardingProgress(user) {
  let pending = [];
  try {
    pending = JSON.parse(localStorage.getItem("pendingOnboardingProgress") || "[]");
  } catch {
    return;
  }
  if (!user?.id || !Array.isArray(pending) || pending.length === 0) return;

  const headers = await authHeaders();
  // Per stap bijhouden of het gelukt is. fetch() faalt niet bij een 4xx/5xx, dus kijken we naar response.ok.
  // Een netwerkfout (offline) vangen we ook op, zodat die stap gewoon als "mislukt" telt.
  const results = await Promise.all(
    pending.map((step) =>
      fetch("/api/track-step", {
        method: "POST",
        headers,
        body: JSON.stringify(step),
      })
        .then((response) => response.ok)
        .catch(() => false),
    ),
  );

  // Alleen de mislukte stappen blijven bewaard voor een volgende poging. De gelukte stappen
  // gaan eruit, want /api/track-step voegt steeds een nieuwe rij toe (opnieuw sturen = dubbel).
  const failed = pending.filter((_, index) => !results[index]);
  if (failed.length === 0) localStorage.removeItem("pendingOnboardingProgress");
  else localStorage.setItem("pendingOnboardingProgress", JSON.stringify(failed));
}

// Slaat antwoorden op onboardingvragen op die zijn gegeven voordat de gebruiker inlogde
// (zie setupAnswers in Layout-onboarding.astro).
// Gaat rechtstreeks naar de tabel course_answers; RLS laat alleen rijen met de eigen user_id toe
// (zie supabase/course_answers.sql). upsert: een bestaand antwoord op dezelfde vraag wordt overschreven.
// Bij een fout blijven de antwoorden in localStorage staan, zodat ze de volgende keer opnieuw worden geprobeerd.
async function savePendingOnboardingAnswers(user) {
  let pending = {};
  try {
    pending = JSON.parse(localStorage.getItem("pendingOnboardingAnswers") || "{}");
  } catch {
    return;
  }
  const rows = Object.entries(pending).map(([questionId, answer]) => ({
    user_id: user?.id,
    category: "onboarding",
    question_id: questionId,
    answer,
    updated_at: new Date().toISOString(),
  }));
  if (!user?.id || rows.length === 0) return;

  const { error } = await supabase
    .from("course_answers")
    .upsert(rows, { onConflict: "user_id,category,question_id" });

  if (error) console.error("Onboarding-antwoorden opslaan mislukt:", error.message);
  else localStorage.removeItem("pendingOnboardingAnswers");
}

/**
 * Rondt het inloggen af: bewaart wat er vóór het inloggen is ingevuld, koppelt de gekozen groep
 * en stuurt de gebruiker door.
 * @param {object} user Ingelogde gebruiker uit Supabase (data.user).
 * @param {string} [destination="/"] Waar de gebruiker heen gaat; geef een veilig pad mee (zie safeNextUrl.js).
 * @returns {Promise<void>} Komt niet echt terug: de pagina wordt vervangen.
 */
export async function finishLogin(user, destination = "/") {
  // Elke stap apart in try/catch: gaat er iets mis (bijv. geen netwerk), dan is de gebruiker
  // toch ingelogd en moet hij altijd doorgestuurd worden in plaats van op de loginpagina te blijven hangen.
  try {
    await savePendingOnboardingProgress(user);
  } catch (error) {
    console.error("Onboarding-voortgang opslaan mislukt:", error);
  }
  try {
    await savePendingOnboardingAnswers(user);
  } catch (error) {
    console.error("Onboarding-antwoorden opslaan mislukt:", error);
  }
  try {
    // Groep die bij het registreren is gekozen opslaan in het profiel.
    await saveSignupGroup(user);
  } catch (error) {
    console.error("Groep opslaan mislukt:", error);
  }
  window.location.replace(destination);
}
