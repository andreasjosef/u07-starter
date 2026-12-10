import type { Writer } from "../domain/ports";
import { errorMessage, isRecord } from "./guards";

// Den riktiga skribenten. Anropar vår egen funktion, som har nyckeln till OpenRouter.

export const writerLive: Writer = {
  name: "språkmodell via /api/summary",
  async write(facts, tone) {
    const response = await fetch("/api/summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ facts, tone }),
    });
    const data: unknown = await response.json().catch(() => null);
    if (!response.ok) throw new Error(errorMessage(data, `Servern svarade ${response.status}.`));
    if (!isRecord(data) || typeof data.text !== "string" || data.text.trim() === "") {
      throw new Error("Modellen svarade utan text.");
    }
    return data.text.trim();
  },
};
