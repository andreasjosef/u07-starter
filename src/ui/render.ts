import { assertNever } from "../domain/assert-never";
import type { YearStats } from "../domain/stats";
import type { Summary, Tone } from "../domain/summary";

// UI:t ritar sidan och rapporterar vad användaren gör.
// Det vet inte varifrån datan kommer.
// Text utifrån sätts med textContent, aldrig innerHTML.

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = ""): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function link(text: string, href: string): HTMLAnchorElement {
  const element = el("a", text);
  element.href = href;
  return element;
}

// --- Formuläret ---

type FormOptions = {
  onSubmit: (login: string, tone: Tone) => void;
};

export function renderForm(root: HTMLElement, { onSubmit }: FormOptions): void {
  const form = el("form");

  const field = el("label", "Användarnamn på GitHub ");
  const input = el("input");
  input.name = "login";
  input.required = true;
  input.autocomplete = "off";
  input.spellcheck = false;
  field.append(input);

  const tones = el("fieldset");
  tones.append(el("legend", "Ton"));
  for (const [value, text] of [["hyllning", "Hyllning"], ["roast", "Roast"]] as const) {
    const option = el("label");
    const radio = el("input");
    radio.type = "radio";
    radio.name = "tone";
    radio.value = value;
    radio.checked = value === "hyllning";
    option.append(radio, ` ${text} `);
    tones.append(option);
  }

  form.append(field, tones, el("button", "Visa mitt år"));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const chosen = new FormData(form).get("tone") === "roast" ? "roast" : "hyllning";
    onSubmit(input.value.trim(), chosen);
  });

  root.replaceChildren(el("h1", "Året i kod"), form);
  input.focus();
}

// --- Laddar och fel ---

export function renderLoading(root: HTMLElement, message: string): void {
  root.replaceChildren(el("p", message));
}

export function renderError(root: HTMLElement, message: string): void {
  const text = el("p", message);
  text.className = "error";
  root.replaceChildren(el("h1", "Något gick snett"), text, link("Tillbaka", "/"));
}

// --- Resultatet ---

function renderSummary(summary: Summary): HTMLElement {
  switch (summary.kind) {
    case "ok":
      return el("blockquote", summary.text);
    case "invented": {
      const text = el("p", `Modellen hittade på siffror (${summary.numbers.join(", ")}). Texten visas inte.`);
      text.className = "error";
      return text;
    }
    case "missing":
      return el("p", `Ingen text den här gången: ${summary.reason}`);
    default:
      return assertNever(summary);
  }
}

type ResultOptions = {
  stats: YearStats;
  summary: Summary;
  tone: Tone;
};

export function renderResult(root: HTMLElement, { stats, summary, tone }: ResultOptions): void {
  const otherTone: Tone = tone === "roast" ? "hyllning" : "roast";

  // En enda siffra visas. Resten av statistiken, och hur den ska se ut, är er att bygga.
  const total = el("p", `${stats.total} bidrag`);
  total.className = "number";

  root.replaceChildren(
    el("h1", `${stats.displayName}, året i kod ${stats.year}`),
    total,
    renderSummary(summary),
    link(`Byt till ${otherTone}`, `/u/${encodeURIComponent(stats.login)}?ton=${otherTone}`),
    " · ",
    link("Ett år till", "/"),
  );
}

// --- Sidan finns inte ---

export function renderNotFound(root: HTMLElement): void {
  root.replaceChildren(el("h1", "Sidan finns inte"), link("Till startsidan", "/"));
}
