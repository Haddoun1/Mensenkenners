/**
 * Maakt van een categorienaam een stuk URL ("slug"), bijv. "Module 1" → "module-1".
 * Kleine letters, spaties worden streepjes en ë/é worden e. Andere tekens blijven staan.
 * Gebruikt door de cursuspagina's ([category]/[step].astro) en het adminpaneel (admin/index.astro).
 * @param {string|undefined} value Tekst, bijv. de Category uit mensenkennersvragen.json.
 * @returns {string|undefined} De slug, of undefined als value ontbreekt.
 */
export const slugify = (value) =>
  value
    ?.toLowerCase()
    .trim()
    .replaceAll(" ", "-")
    .replaceAll("ë", "e")
    .replaceAll("é", "e");

// https://dev.to/bybydev/how-to-slugify-a-string-in-javascript-4o9n