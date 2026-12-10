# U07 – Året i kod

Projektarbete i grupp med muntlig presentation. Projektet startar torsdag 17 december. Koden fryses lördag 2 januari kl. 23.59, och gruppen redovisar måndag 4 januari.

Uppgiften prövar tre kursmål: projektarkitektur och hantering av API-nycklar (mål 5), frontend i TypeScript utan ramverk (mål 7) och felsökning (mål 8). Uppgiften ger bara betyget G. Betyget sätts per person.

## Idén

Ni bygger er egen version av "Wrapped" för GitHub. Man skriver ett användarnamn och får se sitt år i kod: hur mycket man har kodat, den längsta sviten, den bästa dagen och de mest använda språken. En språkmodell skriver en kort text om året, som en hyllning eller en roast.

Varje år har en egen adress som går att dela. Den som vill kan spara år i en egen lista. Listan ligger i `localStorage`, så den syns bara i den egna webbläsaren.

Ni har kodat hela året. Nu bygger ni något som visar det. På presentationen visar vi klassens år, genom att öppna adresserna.

## Domänen äger sanningen

Appen räknar fram all statistik själv. Modellen får bara fakta som appen har räknat fram, och skriver en text utifrån dem.

Modellen kan hitta på saker. Därför kontrollerar appen texten innan den visas. Om modellen skriver en siffra som inte finns i fakta visas inte texten. Statistiken visas ändå.

Det är kärnan i uppgiften: allt som kommer utifrån kontrolleras vid gränsen. Det gäller svaret från GitHub, texten från modellen, adressen i webbläsaren och det som ligger i `localStorage`. Innanför gränsen kan appen lita på sina typer.

## Arkitekturen

Koden delas i tre delar som `main.ts` kopplar ihop:

```
src/
  domain/   typer, statistik, sparade år och kontroll av modellens text
  data/     hämtar, sparar och kontrollerar data
  ui/       allt som syns på sidan, inklusive routern
  main.ts   kopplar ihop delarna, väljer adaptrar och vägar
netlify/functions/
  github.ts   har GitHub-token
  summary.ts  har nyckeln till modellen
```

Kraven:

- Domänen får inte importera från `data/` eller `ui/`. En ESLint-regel kontrollerar det.
- Statistiken räknas fram i domänen, med rena funktioner.
- Appen har en port för GitHub och en för modellen. Varje port har en riktig och en falsk adapter.
- Appen sparar år i `localStorage`, bakom en egen port.
- Appen har minst tre vägar: startsidan, någons år (`/u/:login`) och en sida för de sparade åren. Routern är skriven för hand, utan bibliotek. Den finns i startrepot med de två första vägarna, och gruppen lägger till den tredje.
- Allt som kommer utifrån behandlas som `unknown` och kontrolleras innan det används.
- Nycklarna finns bara i serverless-funktionerna, aldrig i webbläsaren.
- Inga bibliotek eller ramverk i webbläsaren. Verktyg som Vite, TypeScript och ESLint går bra. Det betyder också att kontrollerna skrivs för hand, utan till exempel Zod.
- Gruppen använder bara gratismodeller via OpenRouter. Ingen behöver betala något.

Utöver detta väljer gruppen själv hur koden skrivs, och försvarar sina val.

## Varför arkitekturen behövs

Varje krav har ett skäl i appen:

- GitHubs GraphQL-API svarar inte utan token. Därför måste anropet gå via en serverless-funktion.
- Gratismodellen tillåter 50 anrop per dag, och GitHub har också gränser. Därför behövs falska adaptrar att utveckla mot.
- Modellen kan hitta på siffror. Därför äger domänen sanningen och kontrollerar texten.
- Ett år ska gå att dela. Därför behövs adresser och en router.
- Användaren kan ändra `localStorage` i DevTools. Därför kontrolleras det som läses därifrån.

## Startrepot

Gruppen börjar från [startrepot](https://github.com/andreasjosef/u07-starter). Tryck på **Use this template**, så får gruppen en egen kopia.

Det här finns redan och fungerar:

- De tre delarna `domain/`, `data/` och `ui/`, och ESLint-regeln som håller isär dem.
- Portarna för GitHub och modellen, med en riktig och en falsk adapter var.
- De två serverless-funktionerna som har nycklarna.
- En enkel router med två vägar: startsidan och någons år (`/u/:login`).
- Ett litet exempel som går hela vägen: appen räknar fram antalet bidrag, visar siffran och låter modellen skriva om den.

Det här bygger gruppen:

- Resten av statistiken, med rena funktioner i domänen: minst den längsta sviten, den bästa dagen och de mest använda språken. Datan från GitHub finns redan i startrepot.
- Hur statistiken visas på sidan, och vilka fakta modellen får.
- Porten och adaptern för `localStorage`.
- Den tredje vägen: sidan med de sparade åren.
- Det som gör appen till er egen.

## Gör den till er egen

Startrepot visar grunden. Gruppen bygger vidare och gör appen till sin egen. Några idéer:

- Fler insikter, till exempel vilken månad som var bäst.
- Jämför två år på `/jamfor/:a/:b`.
- Använd sparade år som cache, så att appen gör färre anrop till GitHub.
- Bättre kontroll av modellens text.
- En egen design, till exempel som en berättelse i flera steg.

## Arbetssätt

Gruppen arbetar i ett gemensamt repo med pull requests. Någon annan i gruppen granskar varje pull request innan den slås ihop.

AI-verktyg får användas som stöd. Varje person i gruppen ska kunna förklara all kod i repot, och på presentationen kan frågor ställas till vem som helst.

Ett användarnamn på GitHub är offentligt, men allt man gör med det är inte självklart okej. Spara och visa bara år för personer som har sagt ja. En roast ska vara snäll.

## Leverans

Gruppen lämnar in tre saker:

- Ett repo med en README som förklarar hur appen körs och beskriver gruppens arkitekturbeslut, minst ett per person. Varje beslut säger vad gruppen valde, vad alternativet var och varför, och vem som försvarar det på redovisningen.
- En publicerad version av appen.
- En muntlig presentation.

**Kodfrysning.** Gruppen taggar repot senast lördag 2 januari kl. 23.59. Det som är taggat är det som bedöms. Läraren läser repona på söndagen, så ändringar efter taggen räknas inte.

I presentationen visar gruppen appen och förklarar arkitekturen. Varje person försvarar ett eget arkitekturbeslut. Gruppen visar också hur de hittade en bugg med DevTools.

## Bedömning

Betyget sätts per person. Gruppen lämnar in tillsammans, men var och en visar själv att målen är nådda.

För G på mål 5 försvarar du ett eget arkitekturbeslut på redovisningen. Du kan förklara hur koden är uppdelad och åt vilket håll beroendena går, varför portarna och de falska adaptrarna finns, och varför nycklarna inte får ligga i webbläsaren. Du kan också förklara vilka paket projektet beror på och varför.

För G på mål 7 är appen skriven i strikt TypeScript utan ramverk och bibliotek, med en router skriven för hand. Appen har de tre vägarna. Allt som kommer utifrån kontrolleras innan det används. Historiken visar att du själv har skrivit kod i appen, och du kan förklara den.

För G på mål 8 visar gruppen hur de felsökte med DevTools och brytpunkter, och hur de läste ett typfel. Du kan svara på frågor om hur felsökningen gick till.

## Upplägg

**Tisdag 15 december, föreläsning: lager och beroenden.** Vi bygger vidare på idén från 9 december om att kontrollera data utifrån på ett ställe. Vem får importera vad, och hur ESLint kan säga ifrån. Beroenden i två betydelser: mellan våra egna moduler, och till paket via npm.

**Onsdag 16 december, föreläsning: portar och nycklar.** Falska adaptrar, serverless-funktioner och var en nyckel får finnas. Varför `VITE_`-variabler hamnar i webbläsaren. Mönstret får sitt namn: ports and adapters.

**Torsdag 17 december, workshop: projektstart.** Grupperna bildas, skapar sitt repo från startrepot, gör sitt första riktiga anrop och bestämmer hur de gör appen till sin egen.

**Vecka 52 och 53, handledning.** Inga föreläsningar. Gruppen arbetar själv och tar med sina frågor till handledningen.

Den individuella uppgiften u06 lämnas in söndag 3 januari, dagen efter kodfrysningen.

## Instudering

Kurssidans avsnitt 5, Projektarkitektur och säkerhet, fylls på med det här:

- [Env Variables and Modes](https://vite.dev/guide/env-and-mode) (Vite), som redan finns på kurssidan
- [History API](https://developer.mozilla.org/en-US/docs/Web/API/History_API) (MDN)
- [Window: localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) (MDN)
- [GitHubs GraphQL-API](https://docs.github.com/en/graphql)
- [OpenRouter, dokumentationen](https://openrouter.ai/docs)
- Netlifys dokumentation om Functions

