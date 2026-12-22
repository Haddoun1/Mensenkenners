// Groepen in de browser: de keuzelijst bij het registreren vullen en de gekozen groep in het profiel zetten.
// Gebruikt door de registratiepagina (onboarding/register.astro), finishLogin.js en de Header
// (die saveSignupGroup aanroept, zodat de groep ook wordt opgeslagen als het na het inloggen nog niet gelukt was).
import { supabase } from "./supabase";

/**
 * Haalt alle groepen op voor een keuzelijst (registreren of groep kiezen).
 * Groepsnamen zijn voor iedereen leesbaar, ook zonder in te loggen (zie supabase/groups.sql).
 * @returns {Promise<{groups: {id: string, name: string}[], error: object|null}>} Groepen op naam gesorteerd (bij een fout een lege lijst).
 */
export async function loadGroups() {
  const { data, error } = await supabase.from("groups").select("id, name").order("name");
  return { groups: data || [], error };
}

/**
 * Vult een <select> met de groepen. Zonder groepen blijft de lijst leeg en uitgeschakeld.
 * De eerste optie "Kies je groep" is niet te kiezen, zodat de gebruiker bewust een groep kiest.
 * Zonder groepen is het veld niet meer verplicht, anders kan niemand het formulier versturen.
 * @param {HTMLSelectElement} select De keuzelijst die gevuld wordt (de oude opties worden vervangen).
 * @param {{id: string, name: string}[]} groups Groepen uit loadGroups().
 */
export function fillGroupSelect(select, groups) {
  select.replaceChildren(new Option("Kies je groep", "", true, true));
  select.options[0].disabled = true;

  for (const group of groups) {
    select.append(new Option(group.name, group.id));
  }

  if (groups.length === 0) {
    select.options[0].textContent = "Er zijn nog geen groepen";
    select.disabled = true;
    select.required = false;
  }
}

/**
 * Controleert de pincode van een groep, vóórdat het account wordt aangemaakt (registreren).
 * Alleen voor de melding aan de gebruiker; de echte controle zit in set_my_group (supabase/group_pins.sql).
 * @param {string} groupId Id van de gekozen groep.
 * @param {string} pin De ingevulde pincode.
 * @returns {Promise<"ok"|"wrong"|"no_pin"|"error">} "error" als de controle zelf mislukte.
 */
export async function checkGroupPin(groupId, pin) {
  const { data, error } = await supabase.rpc("check_group_pin", { group_id: groupId, group_pin: pin });
  if (error) return "error";
  return data;
}

/**
 * Slaat de groep die bij het registreren is gekozen op in het profiel, als dat nog niet gebeurd is.
 * Zonder groep kan de deelnemer gewoon verder; de hoofdadmin kan later een groep koppelen.
 * De groep en de pincode staan tot dan in user_metadata.group_id en user_metadata.group_pin (meegegeven
 * bij het registreren). Opslaan gaat via de
 * databasefunctie set_my_group, niet via een update op profiles: deelnemers mogen hun profiel niet zelf wijzigen (RLS).
 * Mag vaak worden aangeroepen: heeft het profiel al een groep, dan gebeurt er niets.
 * @param {object} user Ingelogde gebruiker uit Supabase (met user_metadata).
 * @returns {Promise<void>}
 */
export async function saveSignupGroup(user) {
  const groupFromSignup = user?.user_metadata?.group_id;
  if (!groupFromSignup) return;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("group_id, role")
    .eq("id", user.id)
    .maybeSingle();

  // Bij een fout niets doen; de volgende keer wordt het opnieuw geprobeerd.
  if (error) return;
  // Admins kiezen niet zelf een groep; die koppelt de hoofdadmin (zie set_my_group in supabase/groups.sql).
  if (profile?.group_id || profile?.role === "admin" || profile?.role === "superadmin") return;

  const { error: saveError } = await supabase.rpc("set_my_group", {
    new_group: groupFromSignup,
    group_pin: user.user_metadata.group_pin ?? null,
  });

  // Gelukt: de pincode is niet meer nodig, dus halen we hem weg uit de accountgegevens.
  // Mislukt (bijv. de pincode is intussen gewijzigd): dan koppelt de hoofdadmin de groep via het adminpaneel.
  if (saveError) {
    console.error("Groep opslaan mislukt:", saveError.message);
    return;
  }
  await supabase.auth.updateUser({ data: { group_pin: null } });
}
