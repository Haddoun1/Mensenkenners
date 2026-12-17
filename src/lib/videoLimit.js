// Stuurt de ingesloten YouTube-video's aan (adressen uit toEmbedUrl in videos.js).
//
// 1. Ondertiteling standaard uit: zodra een video voor het eerst speelt, zetten we de ondertiteling uit
//    (cc_load_policy=0 in het adres alleen is niet genoeg: YouTube zet ze soms toch aan, bijv. als de maker
//    ze standaard aan heeft staan). Kijkers kunnen ze zelf weer aanzetten met de CC-knop; dat laten we dan zo.
//
// 2. Eindtijd (end=<seconden> in het adres): de video speelt niet verder dan dat einde. Nodig als het stuk
//    daarna op YouTube kapot is.
//    - Bij gewoon afspelen stopt de video bij het einde; met de afspeelknop kijk je hem opnieuw vanaf 0:00.
//    - Klikt iemand op de tijdbalk voorbij het einde, dan zet YouTube de video zelf op 0:00 (het stuk daarna
//      is kapot). Dat zetten we terug: de video gaat verder waar je was, en blijft spelen als hij speelde.
//      YouTube meldt zo'n klik precies hetzelfde als een bewuste klik op 0:00. Daarom: sta je al bij het einde,
//      dan mag 0:00 wel (opnieuw kijken); zat je ergens middenin, dan ga je terug naar die plek.
//
// Werkt via berichten tussen de pagina en de YouTube-speler (enablejsapi=1), zonder extra script van
// YouTube te laden; dat zou de Content-Security-Policy (script-src) ook tegenhouden.
//
// Gebruikt door de cursuspagina's ([category]/[step].astro) en de videopagina (videos.astro).
// Roep limitVideoEnds() één keer aan nadat de iframes op de pagina staan; alleen iframes met
// enablejsapi=1 in het adres doen mee (die maakt toEmbedUrl).
export function limitVideoEnds() {
  const players = [...document.querySelectorAll('iframe[src*="youtube.com/embed/"][src*="enablejsapi=1"]')]
    // end: eindtijd (0 = geen); lastTime: laatste gewone positie in de video; playing: speelt de video?
    // captionsOff: ondertiteling al uitgezet (maar één keer, zodat de kijker ze zelf weer aan kan zetten).
    .map((iframe) => ({
      iframe,
      end: Number(iframe.src.split("#einde=")[1]) || 0,
      lastTime: 0,
      playing: false,
      captionsOff: false,
    }));
  if (players.length === 0) return;

  const send = (iframe, message) =>
    iframe.contentWindow?.postMessage(JSON.stringify(message), "https://www.youtube.com");

  // Vraag de speler om updates (o.a. de huidige tijd) te sturen.
  const listen = (iframe) => send(iframe, { event: "listening", id: iframe.src, channel: "widget" });
  players.forEach(({ iframe }) => {
    iframe.addEventListener("load", () => listen(iframe));
    listen(iframe);
  });

  // Berichten van de spelers verwerken. Alleen berichten van YouTube zelf, en alleen van een van onze iframes:
  // andere sites of scripts kunnen ook berichten sturen, die negeren we.
  window.addEventListener("message", (event) => {
    if (event.origin !== "https://www.youtube.com") return;
    const player = players.find(({ iframe }) => iframe.contentWindow === event.source);
    if (!player) return;

    let data;
    try {
      data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
    } catch {
      return;
    }

    // Speelstatus bijhouden (1 = speelt, 2 = gepauzeerd).
    const state = data?.info?.playerState;
    if (state === 1) player.playing = true;
    if (state === 2) player.playing = false;

    // Eerste keer afspelen: ondertiteling uit.
    if (state === 1 && !player.captionsOff) {
      player.captionsOff = true;
      send(player.iframe, { event: "command", func: "unloadModule", args: ["captions"] });
      send(player.iframe, { event: "command", func: "unloadModule", args: ["cc"] });
    }

    // Vanaf hier alleen voor video's met een eindtijd.
    if (!player.end) return;

    const currentTime = data?.info?.currentTime;
    if (typeof currentTime !== "number") return;

    // Plotseling terug op 0:00 terwijl je middenin zat (en niet bij het einde): voorbij het einde geklikt.
    // Ga terug naar waar je was; speelde de video, dan speelt hij verder.
    if (currentTime < 0.5 && player.lastTime > 3 && player.lastTime < player.end - 1) {
      send(player.iframe, { event: "command", func: "seekTo", args: [player.lastTime, true] });
      send(player.iframe, { event: "command", func: player.playing ? "playVideo" : "pauseVideo", args: [] });
      return;
    }

    // Toch voorbij het einde terechtgekomen: terug naar net voor het einde.
    if (currentTime > player.end + 0.5) {
      send(player.iframe, { event: "command", func: "seekTo", args: [player.end - 1, true] });
    }
    // Bij (of voorbij) het einde: stoppen. YouTube toont dan het beginscherm met de grote afspeelknop,
    // zodat je de video met één klik opnieuw kunt bekijken (vanaf 0:00).
    if (currentTime >= player.end - 0.5) {
      send(player.iframe, { event: "command", func: "stopVideo", args: [] });
    }

    if (currentTime >= 0.5 && currentTime <= player.end) player.lastTime = currentTime;
  });
}
