// @ts-check
// Instellingen van Astro: hoe de site gebouwd en gedraaid wordt, en de Content Security Policy.
// De overige beveiligingsheaders (en frame-ancestors) zet src/middleware.ts.
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import { loadEnv } from 'vite';

// Het Supabase-adres uit .env lezen; dit configbestand krijgt import.meta.env niet vanzelf.
// Nodig voor connect-src hieronder: de browser mag alleen met de eigen site en Supabase praten.
const { PUBLIC_SUPABASE_URL } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

export default defineConfig({
  // 'server': pagina's worden per verzoek op de server gemaakt (nodig voor o.a. het adminpaneel met cookies).
  output: 'server',
  // Oude URL van de welkompagina blijft werken (bv. bladwijzers).
  redirects: {
    '/onboarding/welkom-no-loader': '/onboarding/welkom',
  },
  // Draait als losse Node.js-server ('standalone'): na `astro build` start je hem met node dist/server/entry.mjs.
  adapter: node({
    mode: 'standalone',
  }),
  security: {
    // Astro's eigen controle van de Origin-header bij formulierverzoeken (POST) staat uit.
    // Bewust (commit "astro render fix"): achter de proxy van Render ziet de server een ander adres
    // (http, interne host) dan de browser stuurt (https://...onrender.com), waardoor elk formulier werd geweigerd.
    // Het risico blijft klein: de admin-sessiecookie is sameSite "lax" (supabaseServer.ts), dus een
    // formulier vanaf een andere site stuurt die cookie niet mee.
    // Wil je dit toch aanzetten: stel dan ook security.allowedDomains in met het Render-adres, zodat Astro
    // de X-Forwarded-headers van de proxy vertrouwt, en test het op Render zelf.
    checkOrigin: false,
    // Content Security Policy: Astro zet per pagina een <meta> met hashes van alle scripts,
    // dus alleen de scripts van de site zelf mogen draaien (beperkt de schade van XSS).
    // Werkt niet in `astro dev`; testen met `astro build` + `astro preview`.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: blob:",
        // Lettertypes alleen van de eigen server: geen IP-adressen naar Google Fonts.
        "font-src 'self'",
        `connect-src 'self' ${PUBLIC_SUPABASE_URL}`,
        // Alleen video's van YouTube en Vimeo mogen in een iframe (zie toEmbedUrl in src/lib/videos.js).
        "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
        // Geen plug-ins (<object>/<embed>), geen ander <base>-adres en formulieren alleen naar de eigen site.
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      // Inline style-attributen (zoals style="--color-accent: ...") zijn nodig voor de modulekleuren.
      styleDirective: {
        resources: ["'self'", "'unsafe-inline'"],
      },
    },
  },
});
