# Mensenkenners: e-learningplatform

**Live:** [vlekkeloos-meesterproef.onrender.com](https://vlekkeloos-meesterproef.onrender.com)

Mensenkenners is een online training voor medewerkers die met bezoekers werken (bijvoorbeeld bij een museum, theater of evenement). Deelnemers leren in korte lessen hoe ze goed en respectvol omgaan met mensen met een beperking. De site is gemaakt als meesterproef voor de HvA, in opdracht van Stichting Mensenkenners.

---

## Inhoud

1. [Wat doet de site?](#wat-doet-de-site)
2. [Tech stack](#tech-stack)
3. [Lokaal opstarten](#lokaal-opstarten)
4. [Projectstructuur](#projectstructuur)
5. [Alle pagina's](#alle-paginas)
6. [Onboarding](#onboarding)
7. [Modules en vragen](#modules-en-vragen)
8. [Voortgang en antwoorden opslaan](#voortgang-en-antwoorden-opslaan)
9. [Database en authenticatie (Supabase)](#database-en-authenticatie-supabase)
10. [Rollen, groepen en het adminpaneel](#rollen-groepen-en-het-adminpaneel)
11. [API-routes](#api-routes)
12. [Components](#components)
13. [Beveiliging](#beveiliging)
14. [Toegankelijkheid](#toegankelijkheid)
15. [Styling en CSS-variabelen](#styling-en-css-variabelen)
16. [Deployment (Render)](#deployment-render)
17. [Licentie](#licentie)

---

## Wat doet de site?

### Voor deelnemers

- **Onboarding.** Een korte introductie: wat Mensenkenners is, waarom het belangrijk is, hoe het dashboard en de simulator werken. Daarna een paar vragen over de eigen ervaring met mensen met een beperking (hoe vaak, hoe zeker, welke houding, waarom de training). De eerste stappen kun je zonder account doorlopen. Vanaf stap 6 log je in of maak je een account aan.
- **Account.** Registreren met voornaam, achternaam, e-mailadres, wachtwoord en groep (bijvoorbeeld je organisatie of afdeling). Het wachtwoord moet sterk zijn. De eisen staan onder het veld en kleuren mee terwijl je typt. Als e-mailbevestiging in Supabase aan staat, krijg je eerst een bevestigingsmail.
- **Dashboard (`/`).** Een kaart per cursus (onboarding plus vier modules) met afbeelding, duur en voortgangsbalk, en een kaart naar de videobibliotheek. Je kunt filteren op "Alle cursussen", "Niet begonnen", "Bezig" en "Voltooid". Op desktop opent een kaart een detailpaneel. Bij een afgeronde cursus kies je tussen **opnieuw starten** (je antwoorden worden gewist) en **je antwoorden terugkijken**.
- **Vier modules:**
  1. Inclusief contact
  2. Perspectief en inlevingsvermogen
  3. Toegankelijkheid van jouw werkplek
  4. Praktijksituaties en toepassing

  Elke module bestaat uit tekstpagina's, video's en interactieve vragen: matching, meerkeuze, schaalvragen, open vragen, zinnen afmaken en kleine "scenario"-spelletjes. Elke module eindigt met de reflectievraag "Wat neem je mee?".
- **Antwoorden blijven bewaard.** Alles wat je invult wordt meteen opgeslagen. Kom je later terug, ook op een ander apparaat, dan staan je antwoorden er nog en ga je verder waar je was.
- **Beperkingssimulator.** Op elke modulepagina zit rechtsboven de knop "Simulator". Daarmee ervaar je de site met minder contrast, wazig zicht, dyslexie, een trillende hand of een vertraagde muis. Sommige opdrachten vragen je dit te gebruiken.
- **Video's (`/videos`).** Alle video's uit de modules plus extra video's, gegroepeerd per onderwerp (doof, slechtziend, enz.) en te filteren.
- **Profiel (`/profile`).** Je gegevens en groep bekijken, je wachtwoord wijzigen (eerst het huidige wachtwoord invullen), je afgeronde cursussen zien en uitloggen.
- **Wachtwoord vergeten.** Via de loginpagina vraag je een resetmail aan. De link brengt je naar `/update-password`.
- **Dark mode.** Met de zon/maan-knop. De keuze wordt onthouden.

### Voor admins

- **Adminpaneel (`/admin`)** met een eigen login (`/admin/login`).
- **Statistieken:** gemiddelde cursustijd, aantal unieke deelnemers, actieve cursussen.
- **Afhaakanalyse:** per module hoeveel deelnemers elke stap bereiken en waar ze stoppen.
- **"Wat neem je mee?":** de antwoorden op de reflectievragen, **anoniem** (zonder naam of e-mailadres).
- **Feedbackgesprek** (alleen hoofdadmin): de deelnemers die aan het eind van module 4 toestemming gaven om benaderd te worden voor een feedbackgesprek.
- **Admintools:** een resetmail sturen, iemand admin maken of de adminrechten weghalen, groepen toevoegen of verwijderen en deelnemers aan een groep koppelen.
- **Groepen:** een groepsleider (admin) ziet alleen zijn eigen groep. De hoofdadmin (superadmin) ziet alles. Zie [Rollen, groepen en het adminpaneel](#rollen-groepen-en-het-adminpaneel).

---

## Tech stack

| Laag | Technologie |
|------|-------------|
| Framework | [Astro](https://astro.build) v7, server-rendered (`output: 'server'`) met de Node-adapter (`standalone`) |
| Database en auth | [Supabase](https://supabase.com) (Postgres + Auth + Row Level Security) |
| Supabase-clients | `@supabase/supabase-js` (browser en API) en `@supabase/ssr` (cookies voor het adminpaneel) |
| Paginaovergangen | Astro view transitions (`<ClientRouter />`) in de onboarding |
| Afbeeldingen | Astro `<Image />` (`astro:assets`) voor verkleinde, geoptimaliseerde afbeeldingen |
| Lettertypes | Inclusive Sans en DM Mono, lokaal in `public/fonts/` (geen Google Fonts) |
| Hosting | [Render](https://render.com) |

> `gsap` staat nog in `package.json`, maar wordt in de code niet meer gebruikt.

---

## Lokaal opstarten

### 1. Vereisten

- Node.js **22.12.0 of hoger**
- Een Supabase-project dat is ingericht volgens [Nieuw Supabase-project opzetten](#nieuw-supabase-project-opzetten)

### 2. Omgevingsvariabelen

Maak in de root een `.env`-bestand aan (dit bestand staat in `.gitignore`):

```env
PUBLIC_SUPABASE_URL=https://<jouw-project>.supabase.co
PUBLIC_SUPABASE_ANON_KEY=<jouw-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<jouw-service-role-key>
```

Alle drie vind je in Supabase onder **Project Settings → API**.

| Variabele | Waar gebruikt | Geheim? |
|-----------|---------------|---------|
| `PUBLIC_SUPABASE_URL` | Overal, ook in de CSP (`connect-src` in `astro.config.mjs`) | Nee |
| `PUBLIC_SUPABASE_ANON_KEY` | Browser en server | Nee. De beveiliging zit in de RLS-regels, niet in deze sleutel. |
| `SUPABASE_SERVICE_ROLE_KEY` | Alleen in `/api/admin-role` (server) | **Ja.** Deze sleutel omzeilt RLS en mag nooit in de browser terechtkomen. |

### 3. Installeren en starten

```sh
npm install
npm run dev       # start op http://localhost:4321
```

| Commando | Actie |
|----------|-------|
| `npm run dev` | Ontwikkelserver op `localhost:4321` |
| `npm run build` | Productieversie bouwen naar `./dist/` |
| `npm run preview` | De gebouwde versie lokaal draaien |

> De Content Security Policy werkt **niet** in `npm run dev`. Test beveiligingsinstellingen met `npm run build` en daarna `npm run preview`.

---

## Projectstructuur

```
/
├── public/
│   ├── fonts/                  # Inclusive Sans + DM Mono (.woff2)
│   ├── images/                 # Logo's, iconen en afbeeldingen die op hun pad worden geladen
│   ├── scripts/
│   │   └── theme-init.js       # Zet dark mode aan vóór het tekenen (geen witte flits)
│   └── styles/
│       ├── global.css          # CSS-variabelen, dark mode, gedeelde stijlen
│       ├── onboarding.css      # Stijlen en view-transition-animaties van de onboarding
│       └── admin-fonts.css     # Lettertypes van het adminpaneel
│
├── src/
│   ├── assets/images/          # Afbeeldingen voor Astro <Image /> (worden verkleind)
│   ├── components/             # Herbruikbare UI-componenten (zie "Components")
│   ├── data/
│   │   ├── mensenkennersvragen.json  # Alle inhoud van de modules + extra video's
│   │   ├── onboarding-steps.json     # De onboardingstappen 1 t/m 11
│   │   └── courses.js                # Cursuskaarten, aantal vragen per cursus, slugs
│   ├── layouts/
│   │   ├── Layout.astro              # Header + inhoud + Footer (dashboard, profiel, 404, privacy)
│   │   └── Layout-onboarding.astro   # Tweekoloms-layout voor onboarding en loginpagina's
│   ├── lib/                    # Hulpcode (Supabase-clients, login, groepen, wachtwoorden, video's)
│   ├── pages/                  # Alle pagina's en API-routes (zie "Alle pagina's")
│   ├── utils/slugify.js        # "Module 1" → "module-1"
│   └── middleware.ts           # Beveiligingsheaders op elke response
│
├── supabase/                   # SQL-scripts om de database in te richten
├── astro.config.mjs            # Astro-config: SSR, Node-adapter, CSP, redirects
└── package.json
```

### `src/lib/`

| Bestand | Wat het doet |
|---------|--------------|
| `supabase.js` | Supabase-client voor de browser, plus `authHeaders()` met het toegangstoken voor de eigen API-routes |
| `supabaseServer.ts` | Server-clients: `getSupabaseForRequest()` (token uit de `Authorization`-header, voor API-routes) en `createSupabaseServerClient()` (sessie in cookies, voor het adminpaneel) |
| `finishLogin.js` | Na het inloggen: lokaal bewaarde onboardingvoortgang en -antwoorden opslaan, de gekozen groep koppelen en doorsturen |
| `emailConfirm.js` | E-mailbevestiging: redirect-URL, mail opnieuw versturen, foutmelding "e-mail niet bevestigd" herkennen |
| `groups.js` | Groepen laden voor de keuzelijst en de gekozen groep opslaan (via de databasefunctie `set_my_group`) |
| `passwordRules.js` | Wachtwoordeisen, foutmeldingen en de lijst die meekleurt onder het wachtwoordveld |
| `safeNextUrl.js` | Controleert `?next=` zodat je na het inloggen alleen naar de eigen site gaat (geen open redirect) |
| `videos.js` | YouTube/Vimeo-links omzetten naar embed-URL's en de videobibliotheek samenstellen |
| `videoLimit.js` | Stuurt YouTube-spelers aan: ondertiteling standaard uit, eindtijd (`end=`) bewaken |

---

## Alle pagina's

| URL | Bestand | Login nodig? | Omschrijving |
|-----|---------|--------------|--------------|
| `/` | `pages/index.astro` | Nee* | Dashboard met cursuskaarten en voortgang |
| `/onboarding/welkom` | `pages/onboarding/welkom.astro` | Nee | Eerste pagina van de onboarding |
| `/onboarding/toegankelijkheid` | `pages/onboarding/toegankelijkheid.astro` | Nee | Tip voor slechtziende gebruikers (VoiceOver/NVDA) |
| `/onboarding/step-1` … `step-11` | `pages/onboarding/[step].astro` | Vanaf stap 6 | Onboardingstappen uit `onboarding-steps.json` |
| `/onboarding/login` | `pages/onboarding/login.astro` | Nee | Inloggen voor deelnemers |
| `/onboarding/register` | `pages/onboarding/register.astro` | Nee | Account aanmaken |
| `/onboarding/wachtwoord-vergeten` | `pages/onboarding/wachtwoord-vergeten.astro` | Nee | Resetmail aanvragen |
| `/update-password` | `pages/update-password.astro` | Via resetlink | Nieuw wachtwoord instellen |
| `/module-1/1` … `/module-4/n` | `pages/[category]/[step].astro` | Ja | Een stap van een module |
| `/intro/1`, `/intro/2` | `pages/[category]/[step].astro` | Nee | Intro-blokken uit de JSON (categorie `Intro`) |
| `/videos` | `pages/videos.astro` | Nee | Videobibliotheek |
| `/profile` | `pages/profile.astro` | Ja | Profiel, wachtwoord wijzigen, afgeronde cursussen |
| `/privacy` | `pages/privacy.astro` | Nee | Privacyverklaring |
| `/admin/login` | `pages/admin/login.astro` | Nee | Login voor admins (op de server) |
| `/admin` | `pages/admin/index.astro` | Admin | Adminpaneel |
| elke onbekende URL | `pages/404.astro` | Nee | "Pagina niet gevonden" (met echte statuscode 404) |

\* Zonder login toont het dashboard alleen de onboardingvoortgang uit `localStorage`.

`/onboarding/welkom-no-loader` is een oude URL die doorverwijst naar `/onboarding/welkom` (zie `redirects` in `astro.config.mjs`).

---

## Onboarding

### Volgorde

```
/onboarding/welkom              → Welkom bij Mensenkenners
/onboarding/toegankelijkheid    → Tip voor slechtziende gebruikers (telt niet mee in de voortgang)
/onboarding/step-1 … step-5     → Uitleg: wat is het, waarom, dashboard, simulator, vragenlijst
/onboarding/step-6              → "Voordat je begint". Vanaf hier moet je ingelogd zijn (requireLogin)
/onboarding/step-7 … step-10    → Vier vragen over ervaring, houding en motivatie
/onboarding/step-11             → Afgerond, knop "Naar het dashboard"
```

### De stappen staan in JSON

De stappen 1 t/m 11 worden niet als losse bestanden gemaakt. Ze staan allemaal in **`src/data/onboarding-steps.json`**. De pagina `src/pages/onboarding/[step].astro` zoekt bij `/onboarding/step-N` het object met `"id": N` op en geeft de velden door aan `Layout-onboarding.astro`. Bestaat de stap niet, dan stuurt de pagina je naar `step-1`.

Voorbeeld van een stap met een vraag:

```json
{
  "id": 7,
  "title": "Stap 7",
  "nextHref": "/onboarding/step-8",
  "backHref": "/onboarding/step-6",
  "headingText": "Ervaring",
  "bodyText": "Hoe vaak heb je contact met mensen met een beperking?",
  "step": 7,
  "totalSteps": 10,
  "stepId": "onboarding_step-7",
  "category": "onboarding",
  "imageSrc": "/images/Mensenkennerskadervisueel.webp",
  "imageAlt": "Blinde man met een witte taststok",
  "variant": "steps-quiz",
  "question": {
    "type": "single",
    "name": "contact_frequentie",
    "options": ["Bijna nooit", "Soms", "Regelmatig", "Dagelijks"]
  }
}
```

| Veld | Omschrijving |
|------|--------------|
| `id` | Stapnummer in de URL (`step-7`) |
| `nextHref` / `backHref` | Waar "Ga verder" en "Ga terug" naartoe gaan |
| `headingText` / `bodyText` | Kop en tekst. Een lege regel (`\n\n`) in `bodyText` begint een nieuwe alinea. |
| `step` / `totalSteps` | Positie in de voortgangsbalk |
| `stepId` / `category` | Sleutel waaronder de voortgang wordt opgeslagen. Zonder `stepId` wordt er niets opgeslagen. |
| `imageSrc` / `imageAlt` | Afbeelding. Staat het bestand ook in `src/assets/images/`, dan wordt het automatisch verkleind. |
| `animated` | `true` bij een bewegende WebP |
| `variant` | Extra CSS-class op `<main>`, bijvoorbeeld `steps-quiz` |
| `requireLogin` | `true`: wie niet is ingelogd, gaat bij "Ga verder" eerst naar de login |
| `showProgress` | `false` verbergt de voortgangsbalk |
| `nextLabel` | Andere tekst op de volgende-knop |
| `question.type` | `single` (radioknoppen, `QuestionSingle.astro`) of `multi` (checkboxes, `QuestionMulti.astro`) |
| `question.name` | Vraag-ID waaronder het antwoord wordt opgeslagen |
| `question.other` | Optietekst (bijv. `"Anders..."`) waarbij een tekstvak verschijnt |
| `question.confirmation` | Zin die verschijnt zodra er een antwoord is gekozen |

### Een stap toevoegen

1. Voeg een object toe aan `onboarding-steps.json` met een nieuw `id`.
2. Pas de `nextHref`/`backHref` van de stappen ervoor en erna aan.
3. Pas zo nodig `totalSteps` in alle stappen aan.
4. Pas `totals.onboarding` in `src/data/courses.js` aan, anders klopt het voortgangspercentage niet.

### Layout-onboarding.astro

Alle onboarding- en loginpagina's gebruiken `src/layouts/Layout-onboarding.astro`. Op desktop zijn dat twee panelen naast elkaar: links de afbeelding (`<slot />`), rechts logo, tekst, een eventuele vraag (`<slot name="question" />`), de voortgangsbalk en de knoppen.

| Prop | Standaard | Omschrijving |
|------|-----------|--------------|
| `title` | — | Tab-titel |
| `headingText` / `bodyText` | — | Kop en tekst rechts |
| `nextHref` / `backHref` | `"/"` | Doel van "Ga verder" en "Ga terug" |
| `step` / `totalSteps` | `1` / `5` | Voortgangsbalk |
| `stepId` / `category` | — | Voor het opslaan van de voortgang |
| `showProgress` / `showNext` / `showBack` / `showDashboardButton` | `true` | Onderdelen aan of uit |
| `mockupSrc` / `mockupAlt` | `""` | Afbeelding (via `OnboardingImage`) |
| `variant` | `""` | Extra class op `<main>` (bijv. `"login"`) |
| `hasQuestion` | automatisch | Wel of geen vraagblok |
| `nextLabel` | `"Ga verder"` | Tekst op de volgende-knop |
| `requireLogin` | `false` | Eerst inloggen voordat je verder kunt |

**Paginaovergangen:** de layout gebruikt `<ClientRouter />`. Bij "Ga verder" schuift de nieuwe stap van rechts in, bij "Ga terug" van links. Dat werkt via de class `is-going-back` op `<html>` en de `::view-transition`-animaties in `public/styles/onboarding.css`.

**Opslaan zonder account:** wie de onboarding doorloopt zonder in te loggen, krijgt de voortgang en antwoorden in `localStorage` (`pendingOnboardingProgress` en `pendingOnboardingAnswers`). Na het inloggen zet `finishLogin.js` ze alsnog in Supabase.

---

## Modules en vragen

### Waar staat de inhoud?

Alle inhoud van de modules staat in **`src/data/mensenkennersvragen.json`**, in de array `blocks`. De pagina `src/pages/[category]/[step].astro` zoekt bij elke URL het juiste blok op:

- `Category` bepaalt de URL: `"Module 1"` → `/module-1/` (via `slugify`)
- De **volgorde** van de blokken met dezelfde `Category` bepaalt het stapnummer: het derde blok van Module 1 is `/module-1/3`
- Bestaat de module of het stapnummer niet, dan geeft de pagina een 404

De pagina wordt per verzoek op de server gemaakt (niet vooraf gebouwd), zodat de beveiligingsheaders uit `middleware.ts` ook hier gelden. Een blok tussen de andere blokken zetten verschuift dus de stapnummers erna.

> **Let op:** voeg je een stap toe of haal je er een weg, pas dan ook `totals` in `src/data/courses.js` aan. Daar staat per module het aantal stappen dat meetelt voor de voortgang. Het afrondscherm (`m1_submit` enz.) telt niet mee.

### Bloktypes

| `type` | Omschrijving |
|--------|--------------|
| `content` | Tekstpagina |
| `video` | Videopagina (YouTube of Vimeo) |
| `question` | Vraagpagina. De vorm hangt af van `input_type`. |
| `video_library` | Geen pagina. Het blok `extra_videos` bevat alleen de extra video's voor `/videos`. |

### Tekstpagina (`content`)

```json
{
  "id": "m3_content_werkplek_toegankelijk",
  "type": "content",
  "Category": "Module 3",
  "title": "Wat maakt een werkplek toegankelijk?",
  "paragraphs": [
    "Eerste alinea.",
    "Tweede alinea."
  ],
  "list": ["Punt één", "Punt twee"],
  "list_numbered": false
}
```

Optionele velden: `text` (één alinea), `paragraphs` (meerdere alinea's), `list` met `list_numbered`, `balance_title`, `link` en `question` (een extra vraagtekst op de pagina). Een blok waarvan het `id` eindigt op `_submit` is het afrondscherm van een module.

### Videopagina (`video`)

```json
{
  "id": "m1_video_placeholder",
  "type": "video",
  "Category": "Module 1",
  "title": "Video over inclusief contact",
  "subtitle": "Bekijk het filmpje. Let op wat er in het contact gebeurt.",
  "url": "https://vimeo.com/…",
  "after_video": {
    "title": "Wat neem je mee uit het filmpje?",
    "text": "Tekst onder de video."
  },
  "optional": true
}
```

- YouTube (`youtube.com/watch?v=…`, `youtu.be/…`) en Vimeo worden automatisch embed-URL's (`toEmbedUrl` in `src/lib/videos.js`).
- Een starttijd (`t=13s`, `start=13`) wordt overgenomen.
- `end=<seconden>` in een YouTube-link laat de video op dat moment stoppen (bewaakt door `videoLimit.js`).
- `library_title` overschrijft de titel in de videobibliotheek.
- Alleen YouTube en Vimeo mogen in een iframe (zie `frame-src` in de CSP). Andere platforms (TikTok, Facebook) worden in de bibliotheek een kaart met een link.

### Vraagtypes (`question` + `input_type`)

Algemene velden voor elke vraag: `id`, `title`, `question`, `text` (inleiding), `required`, `list`, `note` (extra opmerking), `skip_note` (uitleg wanneer je mag overslaan).

**Het `id` moet stabiel blijven.** Het is de sleutel waaronder antwoorden in de database staan. Een `id` veranderen betekent dat bestaande antwoorden niet meer bij de vraag horen.

#### `single_choice`: één antwoord

```json
{
  "id": "m4_q01",
  "type": "question",
  "Category": "Module 4",
  "title": "Paginatitel",
  "question": "Welke aanpak is het meest inclusief?",
  "input_type": "single_choice",
  "required": true,
  "explanation": "Uitleg die na het checken verschijnt.",
  "options": [
    { "text": "Direct hulp overnemen." },
    { "text": "Vragen of hulp gewenst is.", "is_correct": true }
  ]
}
```

Heeft een optie `"is_correct": true`, dan verschijnt de knop **"Check antwoord"** en gaat "Volgende" pas open na het checken. Zonder juist antwoord is het een meningsvraag. Met `required` moet er dan wel iets gekozen zijn. Optioneel: `sample_text` (een tekstblok, bijv. voor de simulatoropdracht "lezen").

#### `multiple_choice`: meerdere antwoorden

```json
{
  "input_type": "multiple_choice",
  "min_selections": 1,
  "max_selections": 3,
  "options": [
    "Informatie over de ingang",
    "Informatie over toiletten",
    { "text": "Geen van deze / weet ik niet", "exclusive": true }
  ]
}
```

Opties mogen gewone tekst zijn of een object. `"exclusive": true` zet de andere keuzes uit. Met `is_correct` op opties werkt de check-knop net als bij `single_choice`.

#### `rating`: schaalvraag

```json
{
  "input_type": "rating",
  "scale": { "min": 1, "max": 5, "min_label": "Niet toegankelijk", "max_label": "Heel goed toegankelijk" }
}
```

#### `long_text` en `sentence_completion`: open vraag of zin afmaken

```json
{
  "input_type": "sentence_completion",
  "question": "Iets wat ik meteen kan verbeteren voor bezoekers is …",
  "example_answer": "Bijvoorbeeld: …"
}
```

Er is geen goed of fout antwoord. Na "Check antwoord" verschijnt het `example_answer` als voorbeeld. Een vraag waarvan het `id` eindigt op **`_meenemen`** is een reflectievraag ("Wat neem je mee?"). De antwoorden daarop zien admins anoniem in het adminpaneel.

#### `matching`: koppelen

```json
{
  "input_type": "matching",
  "pairs": [
    { "prompt": "Je herhaalt je vraag rustig op een andere manier.", "answer": "De bezoeker voelt zich serieus genomen." },
    { "prompt": "Je praat harder in plaats van duidelijker.", "answer": "De bezoeker voelt zich niet gehoord." }
  ]
}
```

De gebruiker kiest per `prompt` een antwoord in een keuzelijst. De antwoorden worden gemixt en elk antwoord kan maar één keer gekozen worden.

#### `scenarios`: minigame met situaties

Twee varianten:

- **Met opties per situatie** (module 2): elke optie heeft een `kind`. Na de keuze verschijnt de bijbehorende quote uit `quotes`.
- **Met vaste kernprincipes** (module 4): bij elk fragment kies je uit `principles` en krijg je een toelichting.

```json
{
  "input_type": "scenarios",
  "scenario_label": "Situatie",
  "quotes": { "aanname": "Quote bij een aanname…", "vraag": "Quote bij een vraag…" },
  "scenarios": [
    {
      "situation": "Een bezoeker met een rollator probeert de zware deur open te duwen.",
      "options": [
        { "kind": "aanname", "text": "Je houdt de deur meteen open." },
        { "kind": "vraag", "text": "Je vraagt: \"Kan ik iets voor je doen?\"" }
      ]
    }
  ],
  "closing": "Afsluitende tekst na de laatste situatie."
}
```

Je kunt pas verder als alle situaties zijn doorlopen.

### Navigatie in een module

- **BottomNav:** "Vorige", de modulenaam en "Volgende", onderaan het scherm.
- **QuestionNav:** de knop "3/9" bovenaan opent een paneel met alle stappen van de module.
- **Simulator:** rechtsboven (zie `Accessibilitysimulator.astro`).
- **Dashboard-knop:** terug naar `/`.

Wie niet is ingelogd en een modulepagina opent, gaat naar `/onboarding/login?next=<deze pagina>` en komt na het inloggen terug. Alleen de categorie `intro` werkt zonder login.

---

## Voortgang en antwoorden opslaan

Er worden twee dingen opgeslagen: **welke stappen iemand heeft bezocht** (voortgang) en **wat iemand heeft ingevuld** (antwoorden).

### Voortgang (`course_progress`)

1. Bij het verlaten van een stap (klik op "Volgende" of het sluiten van de pagina) stuurt de browser een `POST` naar `/api/track-step` met `stepId`, `category`, URL, start- en eindtijd en de duur.
2. Het toegangstoken gaat mee in de `Authorization`-header. De server bepaalt daaruit wie de gebruiker is, dus niemand kan voortgang opslaan voor iemand anders.
3. Elke bezochte stap is een **nieuwe rij**. Er wordt niets bijgewerkt.
4. Het dashboard haalt de voortgang op via `/api/get-progress` en berekent het percentage in de browser: het aantal unieke stappen gedeeld door `totals` uit `courses.js`.
5. **Opnieuw starten** voegt een rij met `step_id = 'reset'` toe en wist de antwoorden van die module. `get-progress` telt alleen stappen na de laatste reset. De oude rijen blijven bewaard voor de statistieken in het adminpaneel.
6. Om te **hervatten** wordt de `current_url` van de laatst bezochte stap gebruikt.

### Antwoorden (`course_answers`)

- Elk antwoord wordt meteen bij een wijziging opgeslagen, rechtstreeks in Supabase. Het verzoek gebruikt `keepalive`, zodat het ook afloopt als de gebruiker direct doorklikt.
- Eén rij per gebruiker, module en vraag (`upsert`): een nieuw antwoord overschrijft het oude.
- Het antwoord is JSON, bijvoorbeeld `{ "values": [...], "checked": true, "scenarios": [...] }`.
- Opent iemand de vraag opnieuw, dan wordt het opgeslagen antwoord weer ingevuld.

---

## Database en authenticatie (Supabase)

Supabase verzorgt de **accounts** (registreren, inloggen, sessies, e-mails) en de **database**. Alle tabellen hebben **Row Level Security (RLS)**: zonder een policy die het toestaat mag niemand iets.

### Supabase-clients

| Client | Bestand | Waar | Hoe weet hij wie je bent? |
|--------|---------|------|---------------------------|
| Browser | `src/lib/supabase.js` | `<script>`-blokken op pagina's | Sessie in de browser (localStorage) |
| API | `getSupabaseForRequest()` in `supabaseServer.ts` | `/api/track-step`, `/api/get-progress` | `Authorization: Bearer <token>` (via `authHeaders()`) |
| Adminpaneel | `createSupabaseServerClient(Astro)` in `supabaseServer.ts` | `/admin`, `/admin/login`, `/api/admin-role`, `/api/groups`, `/api/admin-logout` | Sessiecookie (`httpOnly`, `secure`, `sameSite: lax`) |
| Service role | in `/api/admin-role` | Alleen server | Omzeilt RLS. Alleen voor het wijzigen van rollen en groepen. |

### Authenticatie

| Actie | Waar | Supabase-functie |
|-------|------|------------------|
| Registreren | `/onboarding/register` | `auth.signUp` met `user_metadata`: `name`, `surname`, `group_id` |
| E-mail bevestigen | link in de mail → `/onboarding/login?bevestigd=1` | `emailRedirectTo` |
| Inloggen (deelnemer) | `/onboarding/login` | `auth.signInWithPassword`, daarna `finishLogin()` |
| Inloggen (admin) | `/admin/login` | Op de server, met een cookie-sessie |
| Uitloggen | Header / profiel / adminpaneel | `auth.signOut()` + `/api/admin-logout` |
| Wachtwoord vergeten | `/onboarding/wachtwoord-vergeten` of het adminpaneel | `auth.resetPasswordForEmail` → link naar `/update-password` |
| Nieuw wachtwoord | `/update-password` | `auth.updateUser({ password })` |

**Instellingen in Supabase (Authentication):**
- **Confirm email:** aan = eerst de bevestigingsmail, uit = na het registreren meteen ingelogd. Beide werken.
- **Redirect URLs:** voeg `<site>/onboarding/login` en `<site>/update-password` toe (voor localhost én Render).
- **Wachtwoordeisen:** minimaal 8 tekens, hoofdletter, kleine letter, cijfer en speciaal teken. Houd dit gelijk aan `src/lib/passwordRules.js`: de controle in de browser is alleen voor directe feedback, Supabase dwingt het echt af.

### Tabellen

#### `profiles`

Eén rij per account. Wordt automatisch aangemaakt door de trigger `on_auth_user_created`.

| Kolom | Type | Omschrijving |
|-------|------|--------------|
| `id` | uuid (PK, FK → `auth.users`) | Gebruikers-ID |
| `email` | text | E-mailadres |
| `role` | text | `'user'`, `'admin'` of `'superadmin'` |
| `group_id` | uuid (FK → `groups`) | Groep van de deelnemer. Wordt leeg als de groep wordt verwijderd. |
| `created_at` | timestamptz | Aanmaakdatum |

#### `groups`

| Kolom | Type | Omschrijving |
|-------|------|--------------|
| `id` | uuid (PK) | Groeps-ID |
| `name` | text, uniek | 1 tot 100 tekens |
| `created_at` | timestamptz | Aanmaakdatum |

#### `course_progress`

| Kolom | Type | Omschrijving |
|-------|------|--------------|
| `id` | bigint (PK) | Automatisch oplopend |
| `user_id` | uuid (FK → `auth.users`) | Gebruiker |
| `step_id` | text | Stapnummer (`"3"`), `onboarding_step-4`, of `reset` |
| `category` | text | `onboarding`, `module-1` … `module-4` |
| `current_url` | text | URL van de stap (voor hervatten) |
| `started_at` / `ended_at` | timestamptz | Begin en einde van het bezoek aan de stap |
| `duration_seconds` | integer | Tijd op de stap |
| `created_at` | timestamptz | Moment van opslaan |
| `name`, `email` | text | **Verouderd**, worden niet meer gevuld (privacy) |

#### `course_answers`

| Kolom | Type | Omschrijving |
|-------|------|--------------|
| `user_id` | uuid (FK → `auth.users`) | Gebruiker |
| `category` | text | `onboarding` of `module-1` … `module-4` |
| `question_id` | text | `id` uit de JSON (of `name` bij een onboardingvraag) |
| `answer` | jsonb | Het antwoord |
| `updated_at` | timestamptz | Laatste wijziging |

Primary key: `(user_id, category, question_id)`.

### Databasefuncties

| Functie | Omschrijving |
|---------|--------------|
| `is_admin()` / `is_superadmin()` | Heeft de ingelogde gebruiker deze rol? (gebruikt in de policies) |
| `can_see_user(target)` | Mag de ingelogde admin deze gebruiker zien? Een hoofdadmin altijd, een admin alleen binnen de eigen groep. |
| `set_my_group(new_group)` | Een deelnemer kiest **één keer** zelf een groep. Admins kunnen dit niet. |
| `group_takeaways(filter_group)` | Anonieme antwoorden op de `_meenemen`-vragen voor het adminpaneel |
| `feedback_contacts()` | Alleen voor de hoofdadmin: deelnemers die "Ja, dat mag" kozen bij `m4_feedback_contact` |
| `handle_new_user()` | Trigger: maakt een profiel aan bij registratie |
| `delete_user_data()` | Trigger: wist profiel, voortgang en antwoorden als een account wordt verwijderd |

### Wie mag wat (RLS)?

| Tabel | Deelnemer | Admin (groepsleider) | Hoofdadmin |
|-------|-----------|----------------------|------------|
| `profiles` | Eigen profiel lezen | Eigen profiel lezen | Alles lezen |
| `groups` | Namen lezen (ook zonder login) | Namen lezen | Lezen + beheren |
| `course_progress` | Eigen rijen lezen en toevoegen | + lezen van de eigen groep | + alles lezen |
| `course_answers` | Eigen antwoorden lezen/schrijven/wissen | Alleen anoniem via `group_takeaways()` | + alles lezen |

Niemand kan zijn eigen rol aanpassen: er is geen update-policy op `profiles`. Rollen en groepen wijzigen gaat alleen via `/api/admin-role` (met de service role key) of rechtstreeks in de database.

### Nieuw Supabase-project opzetten

Voer de scripts in `supabase/` uit in de **SQL Editor** (New query → plakken → Run), in **deze volgorde**:

1. `profiles.sql`: tabellen `profiles` en `course_progress` en de registratietrigger
2. `course_answers.sql`: tabel `course_answers` met RLS
3. `security_rls.sql`: RLS aan op alle tabellen, basispolicies
4. `groups.sql`: groepen, rollen, hulpfuncties, admin-policies en startgroepen "Groep A" en "Groep B"
5. `feedback_contact.sql`: functie `feedback_contacts()`
6. `delete_user_data.sql`: opruimen bij het verwijderen van een account

Alle scripts kunnen veilig opnieuw worden uitgevoerd. `security_rls.sql` en `groups.sql` eindigen met een controle die een **lege lijst** moet geven (geen tabellen zonder RLS).

> **Let op:** draai na `security_rls.sql` altijd ook `groups.sql`, anders zien admins tijdelijk niets.

Daarna:

7. **Eerste hoofdadmin aanwijzen** in de SQL Editor:
   ```sql
   update public.profiles set role = 'superadmin' where email = 'naam@voorbeeld.nl';
   ```
8. Stel de redirect-URL's en wachtwoordeisen in (zie [Authenticatie](#authenticatie)).
9. Zet de drie omgevingsvariabelen in `.env` en op Render.

**Account verwijderen:** altijd via **Authentication → Users → Delete user**, niet alleen de rij in `profiles`. De trigger ruimt dan de rest op.

---

## Rollen, groepen en het adminpaneel

| Rol | Wie | Wat ziet en mag deze rol? |
|-----|-----|---------------------------|
| `user` | Deelnemer | Volgt de training, ziet alleen eigen gegevens |
| `admin` | Groepsleider (bijv. leidinggevende) | Ziet de voortgang en anonieme reflecties van de **eigen groep**. Kan iemand uit de eigen groep admin maken of de adminrechten weghalen. |
| `superadmin` | Hoofdadmin (Stichting Mensenkenners) | Ziet alle groepen, beheert groepen, koppelt deelnemers en admins aan een groep, ziet de feedbackcontacten |

**Groepen:**
- Een deelnemer kiest bij het registreren een groep. Die wordt na het inloggen in het profiel gezet via `set_my_group`.
- Daarna kan alleen de hoofdadmin de groep nog wijzigen, in het adminpaneel.
- Admins krijgen hun groep altijd van de hoofdadmin. Zo kan een admin zich niet bij een andere groep aansluiten om die gegevens te zien.
- Een hoofdadmin kan niet via het adminpaneel worden aangepast, alleen in de database.

**Adminpaneel (`/admin`):**
- Niet ingelogd: door naar `/admin/login`. Ingelogd maar geen admin: `/admin/login?geen-toegang`.
- De gegevens worden op de server opgehaald met de sessie van de admin, dus de RLS-regels bepalen wat er zichtbaar is.
- Antwoorden op de reflectievragen zijn altijd anoniem. Alleen de hoofdadmin ziet bij de feedbackcontacten naam en e-mailadres, omdat de deelnemer daar zelf toestemming voor gaf.

---

## API-routes

| Route | Methode | Auth | Wat het doet |
|-------|---------|------|--------------|
| `/api/track-step` | POST | Bearer-token | Slaat één bezochte stap op in `course_progress` |
| `/api/get-progress` | POST | Bearer-token | Geeft de voortgang van de ingelogde gebruiker terug (na de laatste reset) |
| `/api/admin-role` | POST | Admin-cookie | `{ email, action: "add" \| "remove" \| "group", groupId? }`: admin maken, de rechten weghalen of de groep wijzigen |
| `/api/groups` | POST / DELETE | Admin-cookie (alleen hoofdadmin) | `{ name }` groep toevoegen, `{ id }` groep verwijderen |
| `/api/admin-logout` | POST | Cookie | Sluit de admin-sessie en wist de `sb-`-cookies |

---

## Components

| Component | Gebruikt in | Omschrijving |
|-----------|-------------|--------------|
| `BaseHead.astro` | Alle layouts, `videos`, `[step]` | `<head>`: charset, viewport, titel (`… \| Mensenkenners`), `global.css`, favicon en `theme-init.js` |
| `Header.astro` | `Layout.astro` | Logo, links naar Stichting Mensenkenners en INK, "Mijn Profiel" of "Inloggen", dark-modeknop. Op mobiel een hamburgermenu. |
| `Footer.astro` | `Layout.astro` | Logo, lijst met cursussen, links naar "Mijn Profiel" en het adminpaneel, copyright, privacy en contact |
| `CourseCard.astro` | Dashboard | Klikbare cursuskaart met afbeelding, duur en voortgangsbalk |
| `BottomNav.astro` | `[step]` | Vorige / modulenaam / Volgende |
| `Questionnav.astro` | `[step]` | Knop "3/9" + een paneel van links met alle stappen en wat al gedaan is |
| `Accessibilitysimulator.astro` | `[step]` | Paneel van rechts met de beperkingssimulaties |
| `QuestionSingle.astro` / `QuestionMulti.astro` | Onboarding | Radioknoppen / checkboxes in een raster |
| `OnboardingImage.astro` | Onboarding | Afbeelding uit `src/assets/images` (verkleind). Altijd `alt=""`, omdat de tekst ernaast alles zegt. |
| `ThemeLogo.astro` | Header, footer, loginpagina's | Logo dat meewisselt met light/dark mode |
| `ThemeToggle.astro` | Header | Zon/maan-knop. Slaat `theme` op in `localStorage` en zet `dark-mode` op `<html>`. |
| `FixedThemeToggle.astro` | Adminpaneel | Dezelfde knop, vast rechtsboven (voor pagina's zonder header) |

### Beperkingssimulator

| Simulatie | Wat het doet |
|-----------|--------------|
| Contrast | Verlaagt het contrast van de pagina |
| Helderheid | Past de helderheid aan |
| Wazig zicht | Maakt de pagina wazig (blur) |
| Dyslexie | Verwisselt letters in woorden (licht / matig / zwaar) |
| Trilling | Laat de pagina trillen (trillende hand) |
| Cursor vertraging | Verbergt de echte muis en toont een vertraagde aanwijzer (motorische beperking) |

Instellingen zijn te combineren. "Reset alle instellingen" zet alles terug.

---

## Beveiliging

- **Row Level Security** op alle tabellen (zie hierboven).
- **API-routes** bepalen de gebruiker uit het token of de cookie, nooit uit een `userId` in het verzoek.
- **Service role key** wordt alleen gebruikt in `/api/admin-role`, op de server.
- **Content Security Policy** (`astro.config.mjs`): alleen scripts van de site zelf (met hashes), verbindingen alleen naar de eigen site en Supabase, iframes alleen van YouTube en Vimeo, lettertypes alleen lokaal.
- **Beveiligingsheaders** (`src/middleware.ts`): HSTS, `X-Content-Type-Options`, `X-Frame-Options: DENY` + `frame-ancestors 'none'`, `Referrer-Policy` en `Permissions-Policy`.
- **Open redirect voorkomen:** `?next=` wordt gecontroleerd door `safeNextUrl.js`.
- **Admin-sessiecookie:** `httpOnly`, `secure`, `sameSite: lax`.
- **`checkOrigin: false`:** Astro's eigen Origin-controle staat bewust uit, omdat die achter de proxy van Render elk formulier weigerde. De uitleg en hoe je hem weer aanzet staan in `astro.config.mjs`.
- **Privacy:** geen naam of e-mailadres in de voortgang, anonieme reflecties voor groepsleiders, geen Google Fonts, YouTube-ondertiteling standaard uit, en alle gegevens worden gewist als een account wordt verwijderd. Zie `/privacy`.

---

## Toegankelijkheid

De training gaat over inclusie, dus de site zelf moet ook toegankelijk zijn:

- Gebouwd met de schermlezers **NVDA** (Windows) en **VoiceOver** (iOS) in gedachten. Op `/onboarding/toegankelijkheid` krijgen slechtziende gebruikers een tip over welke schermlezer het best werkt.
- Een skip-link "Naar de inhoud", zichtbare focusranden, en alles werkt met het toetsenbord.
- Panelen (simulator, vragennavigatie) zijn `inert` zolang ze dicht zijn.
- Vragen staan in een `fieldset` met `legend`. Meldingen gebruiken `role="status"` of `aria-live`.
- Koppen hebben `role="heading"` waar nodig, en de paginatitel eindigt op "| Mensenkenners".
- Video's krijgen Nederlandse spelerknoppen (`hl=nl`).
- Lettertype **Inclusive Sans**, speciaal ontworpen voor leesbaarheid.
- Dark mode zonder witte flits (`theme-init.js`).

---

## Styling en CSS-variabelen

Alle kleuren, lettertypes en groottes staan als CSS-variabelen in `public/styles/global.css`. Dark mode overschrijft ze in `html.dark-mode { … }`.

> **Nieuwe variabele?** Voeg ook een waarde toe in `html.dark-mode`, anders blijft in dark mode de lichte waarde staan.

### Merkkleuren

| Variabele | Light | Gebruik |
|-----------|-------|---------|
| `--color-text` | `#000000` | Standaard tekst |
| `--color-background` | `#ffffff` | Achtergrond |
| `--color-green` | `#2adc9d` | Primaire accentkleur, onboardingkaart |
| `--color-cyan` | `#B1F2D9` | Lichte accenttint |
| `--color-cyan-dark` | `#176049` | Donkere variant van cyan |
| `--color-pink` | `#FF94E1` | Module 1 |
| `--color-yellow` | `#E9F279` | Module 2 |
| `--color-red` | `#ff9b38` | Module 3 |
| `--color-blue` | `#8fbbff` | Module 4 |

### Modulekleuren

`[step].astro` zet per pagina `--color-accent` op `.page-shell`, op basis van:

```css
--accent-intro:    #B1F2D9;
--accent-module-1: #FF94E1;
--accent-module-2: #E9F279;
--accent-module-3: #ff9b38;
--accent-module-4: #8fbbff;
```

Voor dark mode zijn er de varianten `--accent-…-dark`. Pas bij een andere modulekleur beide aan.

### Statuskleuren en oppervlakken

`--color-surface`, `--color-text-muted`, `--color-text-inverse`, en per status een achtergrond, rand en tekstkleur: `--color-success-*`, `--color-error-*`, `--color-warning-*`, `--color-info-*` en `--color-neutral-*`.

### Module-UI

| Variabele | Omschrijving |
|-----------|--------------|
| `--module-card-background` | Achtergrond van de contentkaart |
| `--module-option-label-hover` | Hover op een antwoordoptie |
| `--module-option-checked-letter` | Letterbox (A/B/C) bij een selectie |
| `--module-text-input` | Achtergrond van tekstvelden |
| `--module-right-correct` / `--module-wrong-error` | Feedback bij een goed of fout antwoord |
| `--simulator-background-panel` | Achtergrond van het simulatorpaneel |
| `--select-dropdown` | Achtergrond van `<option>` |

### Onboarding

`--onboarding-text`, `--onboarding-label`, `--onboarding-back-button` en `--error-login`.

### Achtergronden

`--gradient-bg-cyan` (pagina), `--gradient-bg-cyan-card` (kaarten) en `--gradient-bg-header` (header).

### Lettertypes

Gebruik altijd de variabele, nooit de lettertypenaam direct. Alle variabelen wijzen naar **Inclusive Sans**, dat bestaat in de gewichten 400, 500, 600 en 700:

| Variabele | Lettertype |
|-----------|------------|
| `--font-extra-light`, `--font-light`, `--font-regular` | Inclusive Sans Regular (400) |
| `--font-medium` | Inclusive Sans Medium (500) |
| `--font-semi-bold` | Inclusive Sans Semi Bold (600) |
| `--font-bold`, `--font-extra-bold` | Inclusive Sans Bold (700) |
| `--font-italic`, `--font-…-italic` | Cursieve varianten |

Het adminpaneel gebruikt daarnaast **DM Mono** voor cijfers (`public/styles/admin-fonts.css`).

### Groottes

| Variabele | Waarde |
|-----------|--------|
| `--size-xxs` | 0.5rem |
| `--size-xs` | 0.75rem |
| `--size-sm` | 0.875rem |
| `--size-base` | 1rem |
| `--size-card-text` | 1.0625rem |
| `--size-lg` | 1.125rem |
| `--size-xl` | 1.25rem |
| `--size-2xl` … `--size-4xl` | 1.5rem … 2.25rem |
| `--size-5xl` … `--size-10xl` | 3rem … 10rem |

---

## Deployment (Render)

De site draait als een Node.js-server (`output: 'server'`, adapter `@astrojs/node` in `standalone`-modus).

```sh
npm run build
node ./dist/server/entry.mjs
```

Instellingen op Render:

- **Build command:** `npm install && npm run build`
- **Start command:** `node ./dist/server/entry.mjs`
- **Environment:** `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY` en `SUPABASE_SERVICE_ROLE_KEY`
- Node-versie 22.12.0 of hoger

`PUBLIC_SUPABASE_URL` moet al tijdens de **build** beschikbaar zijn, omdat hij in de Content Security Policy terechtkomt.

---

## Licentie

MIT. Zie het bestand `MIT License`.
