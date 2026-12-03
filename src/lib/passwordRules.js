// Eisen voor een sterk wachtwoord. Houd deze gelijk aan de instellingen in Supabase
// (Authentication → Providers → Email: minimale lengte en verplichte tekens), want alleen daar
// worden ze ook echt afgedwongen; deze controle in de browser is voor directe feedback.
// label: in de lijst onder het veld. missing: in de foutmelding ("Je wachtwoord mist nog …").
export const PASSWORD_RULES = [
  { label: "Minstens 8 tekens", missing: "minstens 8 tekens", test: (pw) => pw.length >= 8 },
  { label: "Een hoofdletter", missing: "een hoofdletter", test: (pw) => /[A-Z]/.test(pw) },
  { label: "Een kleine letter", missing: "een kleine letter", test: (pw) => /[a-z]/.test(pw) },
  { label: "Een cijfer", missing: "een cijfer", test: (pw) => /[0-9]/.test(pw) },
  { label: "Een speciaal teken (!?@#)", missing: "een speciaal teken (zoals ! ? @ #)", test: (pw) => /[^A-Za-z0-9]/.test(pw) },
];

export function isStrongPassword(pw) {
  return PASSWORD_RULES.every((rule) => rule.test(pw));
}

// Zegt precies wat er nog aan het wachtwoord ontbreekt, of "" als het sterk genoeg is.
// Bijvoorbeeld: "Je wachtwoord mist nog een hoofdletter en een cijfer."
export function passwordProblem(pw, subject = "Je wachtwoord") {
  if (!pw) return "Vul een wachtwoord in.";
  const [lengthRule, ...otherRules] = PASSWORD_RULES;
  const tooShort = !lengthRule.test(pw);
  const missing = otherRules.filter((rule) => !rule.test(pw)).map((rule) => rule.missing);
  const list = missing.length <= 1 ? missing.join("") : `${missing.slice(0, -1).join(", ")} en ${missing.at(-1)}`;

  if (tooShort && missing.length) return `${subject} is te kort (gebruik minstens 8 tekens) en mist nog ${list}.`;
  if (tooShort) return `${subject} is te kort: gebruik minstens 8 tekens.`;
  if (missing.length) return `${subject} mist nog ${list}.`;
  return "";
}

// Zet onder een wachtwoordveld een lijst met de eisen die meekleurt tijdens het typen.
// De lijst verschijnt pas bij het typen en verdwijnt weer als alles klopt, zodat het formulier kort blijft.
// Zolang het wachtwoord niet sterk genoeg is, is het veld ongeldig en blokkeert de browser het formulier.
export function attachPasswordRules(input) {
  const list = document.createElement("ul");
  list.className = "password-rules";
  list.id = `${input.id}-rules`;
  input.setAttribute("aria-describedby", list.id);

  const items = PASSWORD_RULES.map((rule) => {
    const item = document.createElement("li");
    item.textContent = rule.label;
    list.append(item);
    return { rule, item };
  });

  // Foutmelding onder het veld (bijv. op de registratiepagina) zegt wat er nog ontbreekt.
  const errorText = input.closest("label")?.querySelector(".error");

  const update = () => {
    const pw = input.value;
    const strong = isStrongPassword(pw);
    for (const { rule, item } of items) item.classList.toggle("is-met", rule.test(pw));
    list.hidden = pw === "" || strong;
    const problem = passwordProblem(pw);
    // De browser toont deze tekst bij het versturen, en een schermlezer leest hem dan voor.
    input.setCustomValidity(problem);
    if (errorText && problem) errorText.textContent = problem;
  };

  input.addEventListener("input", update);
  input.after(list);
  update();
}
