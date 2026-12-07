// Alles wat moet gebeuren zodra iemand is ingelogd, daarna door naar de bestemming.
// Gebruikt door de loginpagina en de registratiepagina (na registreren ben je meteen ingelogd).
import { supabase, authHeaders } from "./supabase";
import { saveSignupGroup } from "./groups";

// Slaat onboardingstappen op die zijn doorlopen voordat de gebruiker inlogde
// (zie saveProgress in Layout-onboarding.astro).
async function savePendingOnboardingProgress(user) {
  let pending = [];
  try {
    pending = JSON.parse(localStorage.getItem("pendingOnboardingProgress") || "[]");
  } catch {
    return;
  }
  if (!user?.id || pending.length === 0) return;

  const headers = await authHeaders();
  await Promise.all(
    pending.map((step) =>
      fetch("/api/track-step", {
        method: "POST",
        headers,
        body: JSON.stringify(step),
      }),
    ),
  );

  localStorage.removeItem("pendingOnboardingProgress");
}

// Slaat antwoorden op onboardingvragen op die zijn gegeven voordat de gebruiker inlogde
// (zie setupAnswers in Layout-onboarding.astro).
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

export async function finishLogin(user, destination = "/") {
  await savePendingOnboardingProgress(user);
  await savePendingOnboardingAnswers(user);

  // Groep die bij het registreren is gekozen opslaan in het profiel.
  await saveSignupGroup(user);
  window.location.replace(destination);
}
