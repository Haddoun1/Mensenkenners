// Zet dark mode aan voordat de pagina getekend wordt (voorkomt een witte flits).
// Los bestand in plaats van een inline script, zodat de Content Security Policy het toestaat.
// Geladen in de <head> (BaseHead.astro en de adminpagina's); de keuze "theme" wordt elders in localStorage gezet.
// try/catch: als opslag geblokkeerd is (strenge privacy-instellingen) gooit localStorage een fout.
try {
  if (localStorage.getItem("theme") === "dark") {
    document.documentElement.classList.add("dark-mode");
  }
} catch {}
