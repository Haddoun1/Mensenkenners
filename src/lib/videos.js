// Video's: embed-adressen maken en de verzameling video's uit de vragen-JSON.
// Gebruikt door de cursuspagina's ([category]/[step].astro) en de videopagina (videos.astro).
// Het dashboard (index.astro) gebruikt ook allVideos.
import data from "../data/mensenkennersvragen.json";

// Zet een YouTube- of Vimeo-adres om naar het adres van de speler die in een iframe past.
// Een YouTube-adres mag "end=<seconden>" bevatten: dan stopt de video op dat moment
// (bijv. als de rest van een video op YouTube kapot is).
// @param url Adres zoals het in de JSON staat (youtube.com/watch?v=…, youtu.be/…, vimeo.com/…).
// @returns Het embed-adres; een onbekend adres komt ongewijzigd terug.
// Leest de starttijd uit een video-adres, in seconden: "t=13s", "t=13", "t=1m5s" of "start=13".
// Geeft null als er geen (geldige) starttijd in staat.
const startSeconds = (url) => {
  const value = url?.match(/[?&#](?:t|start)=([0-9hms]+)/)?.[1];
  if (!value) return null;
  if (/^\d+$/.test(value)) return Number(value);
  const [, h = 0, m = 0, s = 0] = value.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/) || [];
  const total = Number(h) * 3600 + Number(m) * 60 + Number(s);
  return total > 0 ? total : null;
};

export const toEmbedUrl = (url) => {
  // Starttijd uit het originele adres (bijv. youtube.com/watch?v=…&t=13s) meenemen naar de speler;
  // anders begint de video toch bij 0:00.
  const start = startSeconds(url);
  if (url?.includes("vimeo.com")) {
    const id = url.split("/").filter(Boolean).pop()?.split("?")[0];
    // Vimeo leest de starttijd uit de hash: #t=13s.
    return `https://player.vimeo.com/video/${id}${start ? `#t=${start}s` : ""}`;
  }
  const end = url?.match(/[?&]end=(\d+)/)?.[1];
  // De eindtijd bewaakt limitVideoEnds() (src/lib/videoLimit.js), niet YouTube zelf: met YouTube's eigen
  // end-parameter springt de video naar 0:00 als iemand voorbij het einde klikt.
  // enablejsapi=1 laat de site de speler volgen; #einde=… is alleen voor ons script (YouTube negeert het).
  // cc_load_policy=0: ondertiteling staat niet vanzelf aan (en limitVideoEnds in videoLimit.js zet ze bij het afspelen uit).
  // hl=nl: de knoppen en menu's van de speler in het Nederlands (anders leest een schermlezer ze in het Engels voor).
  // start=…: YouTube begint de video op dat moment.
  const playerParams = `?hl=nl&cc_load_policy=0&enablejsapi=1${start ? `&start=${start}` : ""}${end ? `#einde=${end}` : ""}`;
  if (url?.includes("youtube.com/watch?v=")) {
    const id = url.split("v=")[1]?.split("&")[0];
    return `https://www.youtube.com/embed/${id}${playerParams}`;
  }
  if (url?.includes("youtu.be/")) {
    const id = url.split("youtu.be/")[1]?.split("?")[0];
    return `https://www.youtube.com/embed/${id}${playerParams}`;
  }
  return url;
};

// Alleen YouTube en Vimeo spelen we af in de pagina (zie frame-src in astro.config.mjs).
// Andere video's (TikTok, Facebook) worden een kaart met een link naar de video op die site.
const externalPlatforms = { "tiktok.com": "TikTok", "facebook.com": "Facebook" };

// Vult elke video aan met platform (bij een externe link) en embedUrl (bij YouTube/Vimeo).
// Geeft een nieuwe lijst terug; de originele video-objecten uit de JSON worden niet aangepast.
export const prepareVideos = (videos = []) =>
  videos.map((video) => {
    const platform = Object.entries(externalPlatforms).find(([domain]) => video.url?.includes(domain))?.[1];
    return {
      ...video,
      platform,
      embedUrl: platform ? "" : toEmbedUrl(video.url)?.trim() || "",
    };
  });

// Onderwerpen van de video's, in de volgorde waarin ze voorkomen.
export const videoCategoriesOf = (videos) => [...new Set(videos.map((video) => video.category).filter(Boolean))];

// Alle video's om verder te kijken: het blok "extra_videos" in de JSON (geen slide, alleen voor de videopagina).
export const extraVideos = prepareVideos(data.blocks.find((block) => block.id === "extra_videos")?.videos);

// De video's die in de modules zelf staan (videoblokken met een url), onder het onderwerp "Uit de modules".
// label toont uit welke module de video komt. "library_title" in de JSON overschrijft een te algemene titel.
export const moduleVideos = prepareVideos(
  data.blocks
    .filter((block) => block.type === "video" && block.url && String(block.Category).startsWith("Module"))
    .map((block) => ({
      category: "Uit de modules",
      label: block.Category,
      title: block.library_title || block.title.replace(/^Video over /, "").replace(/^./, (c) => c.toUpperCase()),
      url: block.url,
    })),
);

// Alles samen voor de videopagina: eerst de video's uit de modules, dan de extra video's.
export const allVideos = [...moduleVideos, ...extraVideos];
