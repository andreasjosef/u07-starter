import type { YearStats } from "./stats";

// Domänen äger sanningen, modellen formulerar den.
// Modellen får fakta som meningar. Varje siffra i dess text måste finnas i fakta.

export type Tone = "hyllning" | "roast";

// Tonen kan komma från adressen, till exempel ?ton=roast. Allt okänt blir hyllning.
export function parseTone(value: string | null): Tone {
  return value === "roast" ? "roast" : "hyllning";
}

export type Summary =
  | { kind: "ok"; text: string }
  | { kind: "invented"; text: string; numbers: number[] }
  | { kind: "missing"; reason: string };

export function toFacts(stats: YearStats): string[] {
  // Ett faktum per sak som appen har räknat fram. Lägg till fler när statistiken växer.
  return [`${stats.displayName} gjorde ${stats.total} bidrag på GitHub under ${stats.year}.`];
}

export function numbersIn(text: string): number[] {
  return (text.match(/\d+/g) ?? []).map(Number);
}

export function judgeSummary(text: string, facts: string[]): Summary {
  const allowed = new Set(facts.flatMap(numbersIn));
  const invented = [...new Set(numbersIn(text))].filter((n) => !allowed.has(n));
  return invented.length === 0 ? { kind: "ok", text } : { kind: "invented", text, numbers: invented };
}
