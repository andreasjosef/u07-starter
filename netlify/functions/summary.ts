// Serverless-funktion: ber en språkmodell skriva en kort text om året.
// Nyckeln till OpenRouter får bara finnas här på servern.
// Modellen får bara fakta som domänen har räknat fram.

const PROMPTS = {
  hyllning: "Skriv en kort, varm och lite överdrivet peppig hyllning på svenska.",
  roast: "Skriv en kort, snäll men vass roast på svenska, som en kompis som retas.",
};

const RULES = `Utgå bara från fakta nedan. Högst fyra meningar.
Använd inga andra siffror än de som står i fakta. Hitta inte på något.`;

function error(status: number, message: string): Response {
  return Response.json({ error: message }, { status });
}

// Gratismodeller slutar på ":free". "openrouter/free" väljer en gratismodell åt oss.
function isFreeModel(model: string): boolean {
  return model === "openrouter/free" || model.endsWith(":free");
}

function isTone(value: unknown): value is keyof typeof PROMPTS {
  return value === "hyllning" || value === "roast";
}

export default async (request: Request): Promise<Response> => {
  if (request.method !== "POST") return error(405, "Använd POST.");

  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL ?? "openrouter/free";
  if (!apiKey) return error(500, "OPENROUTER_API_KEY saknas på servern.");
  if (!isFreeModel(model)) return error(500, `Modellen ${model} är inte gratis.`);

  // Även data från vår egen frontend är data utifrån.
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null || !("facts" in body) || !("tone" in body)) {
    return error(400, "Skicka med facts och tone.");
  }
  const { facts, tone } = body;
  if (!isTone(tone)) return error(400, "Okänd ton.");
  if (
    !Array.isArray(facts) ||
    facts.length === 0 ||
    facts.length > 12 ||
    !facts.every((fact) => typeof fact === "string" && fact.length <= 300)
  ) {
    return error(400, "Ogiltiga fakta.");
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: `${PROMPTS[tone]}\n${RULES}` },
        { role: "user", content: facts.join("\n") },
      ],
    }),
  });

  if (response.status === 429) return error(429, "dagens gratisanrop är slut.");
  if (!response.ok) return error(502, `OpenRouter svarade ${response.status}.`);

  const data: unknown = await response.json();
  const text =
    typeof data === "object" && data !== null && "choices" in data && Array.isArray(data.choices)
      ? data.choices[0]?.message?.content
      : undefined;
  if (typeof text !== "string") return error(502, "Modellen svarade inte med text.");

  return Response.json({ text });
};
