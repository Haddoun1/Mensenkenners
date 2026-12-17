// Centrale cursusdata: gebruikt door het dashboard (index.astro) en het profiel (profile.astro),
// zodat het aantal vragen per module maar op één plek staat.
// Ook de Footer (Footer.astro) gebruikt deze lijst.

// Afbeeldingen worden geïmporteerd zodat Astro's <Image /> ze kan verkleinen en optimaliseren.
import onboardingImage from "../assets/images/mockupmensenkenners.webp";
import module1Image from "../assets/images/Mensenkennerskaderdoof.webp";
import module2Image from "../assets/images/Mensenkennerskadersd.webp";
import module3Image from "../assets/images/Mensenkennerskaderroller.webp";
import module4Image from "../assets/images/Mensenkennerskadervisueel.webp";

// De cursuskaarten op het dashboard, in deze volgorde.
// id: zelfde sleutel als in totals hieronder. href: eerste pagina van de cursus. color: CSS-variabele voor de modulekleur.
// duration: geschatte duur in minuten. progress staat hier op 0; de echte voortgang wordt op de pagina berekend.
export const courses = [
  {
    id: "onboarding",
    title: "Onboarding",
    image: onboardingImage,
    description:
      "Begin hier. Je leert wat Mensenkenners is en hoe de training werkt. Daarna beantwoord je een paar korte vragen over je eigen ervaring.",
    progress: 0,
    href: "/onboarding/welkom",
    color: "var(--color-green)",
    duration: 3,
  },
  {
    id: "module_1",
    title: "Module 1: Inclusief contact",
    description:
      "In deze module oefen je met de basis. Die kun je in veel situaties gebruiken.",
    image: module1Image,
    progress: 0,
    href: "/module-1/1",
    color: "var(--color-pink)",
    duration: 15,
  },
  {
    id: "module_2",
    title: "Module 2: Perspectief en inlevingsvermogen",
    description:
      "In deze module sta je stil bij situaties waarin bezoekers de wereld anders ervaren.",
    image: module2Image,
    progress: 0,
    href: "/module-2/1",
    color: "var(--color-yellow)",
    duration: 15,
  },
  {
    id: "module_3",
    title: "Module 3: Toegankelijkheid van jouw werkplek",
    description:
      "In deze module leer je hoe je jouw werkplek beter toegankelijk maakt.",
    image: module3Image,
    progress: 0,
    href: "/module-3/1",
    color: "var(--color-red)",
    duration: 15,
  },
  {
    id: "module_4",
    title: "Module 4: Praktijksituaties en toepassing",
    description: "In deze module oefen je met herkenbare situaties.",
    image: module4Image,
    progress: 0,
    href: "/module-4/1",
    color: "var(--color-blue)",
    duration: 15,
  },
];

// Totale aantal vragen per cursus, gebruikt om het voortgangspercentage te berekenen.
// Het afrondscherm aan het eind van een module (bijv. m3_submit) telt niet mee: veel deelnemers gaan
// daar via de Dashboard-knop bovenaan weg, waardoor die stap niet wordt opgeslagen en de module op 90% bleef staan.
export const totals = {
  onboarding: 10,
  module_1: 7,
  module_2: 11,
  module_3: 11,
  module_4: 13,
};

// Telt deze opgeslagen stap mee voor de voortgang? Alleen stap 1 t/m het totaal hierboven.
// Zo telt het afrondscherm niet mee: wie een vraag overslaat en daarna op "Module afronden" klikt,
// komt niet op 100%. Stap-id's zijn "4" (modules) of "onboarding_step-4" (onboarding).
export function countsForProgress(courseId, stepId) {
  const stepNumber = Number(String(stepId).match(/(\d+)$/)?.[1]);
  return stepNumber >= 1 && stepNumber <= (totals[courseId] ?? 0);
}

// Startpagina van elke cursus.
export const courseStartHref = {
  onboarding: "/onboarding/welkom",
  module_1: "/module-1/1",
  module_2: "/module-2/1",
  module_3: "/module-3/1",
  module_4: "/module-4/1",
};

// Zet de category-slug uit course_progress om naar een cursus-ID.
export const categoryToCourseId = {
  onboarding: "onboarding",
  "module-1": "module_1",
  "module-2": "module_2",
  "module-3": "module_3",
  "module-4": "module_4",
};
