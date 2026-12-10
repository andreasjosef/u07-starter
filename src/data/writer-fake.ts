import type { Writer } from "../domain/ports";

// Den falska skribenten: en färdig text, inga anrop.
// Den använder bara siffror som finns i fakta, precis som modellen ska.
// Prova att lägga till en påhittad siffra och se vad domänen gör.

export const writerFake: Writer = {
  name: "falsk skribent",
  async write(facts, tone) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    const [total] = facts;
    return tone === "roast"
      ? `Okej, vi måste prata om ditt år. ${total} Imponerande, men har du testat att gå ut? Solen saknar dig.`
      : `Vilket år! ${total} Det är inte en kodare, det är en naturkraft. Ge dig själv en applåd.`;
  },
};
