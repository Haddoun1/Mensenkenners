import { defineMiddleware } from "astro:middleware";

// Beveiligingsheaders op elke response, ook van het adminpaneel en de API-routes.
// De Content-Security-Policy voor scripts en styles maakt Astro zelf (zie astro.config.mjs);
// frame-ancestors werkt alleen als header, dus die vullen we hier aan.
// Astro voert deze middleware automatisch uit voor elk verzoek (het bestand heet src/middleware.ts).
//
// Wat de headers doen:
//   - Strict-Transport-Security: de browser gebruikt een jaar lang alleen https voor deze site.
//   - X-Content-Type-Options: de browser raadt het bestandstype niet zelf (bijv. tekst niet als script uitvoeren).
//   - X-Frame-Options / frame-ancestors: de site mag niet in een iframe op een andere site (tegen clickjacking).
//   - Referrer-Policy: andere sites zien alleen ons domein, niet de volledige URL waar de bezoeker vandaan komt.
//   - Permissions-Policy: camera, microfoon, locatie, betalen en usb staan uit; de site heeft ze niet nodig.
const securityHeaders: Record<string, string> = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
};

const FRAME_ANCESTORS = "frame-ancestors 'none'";

// next() laat Astro eerst de pagina of API-route afhandelen; daarna zetten we de headers op die response.
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();

  for (const [name, value] of Object.entries(securityHeaders)) {
    response.headers.set(name, value);
  }

  // Niet overschrijven: Astro kan zelf al een CSP-header met script-hashes hebben gezet.
  const csp = response.headers.get("Content-Security-Policy")?.trim().replace(/;+$/, "");
  response.headers.set("Content-Security-Policy", csp ? `${csp}; ${FRAME_ANCESTORS}` : FRAME_ANCESTORS);

  return response;
});
