# u07-starter – Året i kod

Startpunkten för projektet u07.

**Uppgiften står i [docs/uppgift.md](docs/uppgift.md). Läs den först.**

Den färdiga appen visar ett år i kod för ett användarnamn på GitHub: bidrag, längsta svit, bästa dag och mest använda språk. En språkmodell skriver en kort text om året, som en hyllning eller en roast.

Startrepot är ett litet exempel som går hela vägen, från GitHub till sidan. Det visar en enda siffra, antalet bidrag, och modellens text om den. Resten bygger ni.

Appen räknar fram all statistik själv. Modellen får bara formulera den.

## Kom igång

Tryck på **Use this template** här på GitHub, så får gruppen en egen kopia. Klona den och kör:

```
npm install
npm run dev
```

Öppna sidan. Appen använder falsk data och behöver inga nycklar.

För att använda riktig data:

1. Skapa en token på GitHub under Settings > Developer settings > Personal access tokens > Fine-grained. Inga extra rättigheter behövs. Sätt ett kort utgångsdatum.
2. Skapa ett gratiskonto på OpenRouter och en API-nyckel. Lägg inte in några krediter.
3. Kopiera `.env.example` till `.env` och fyll i båda.
4. Starta om `npm run dev` och öppna `/?source=live`.

## Strukturen

```
src/
  domain/
    year.ts               typerna för ett år på GitHub
    stats.ts              räknar fram statistiken, med rena funktioner. Än så länge bara antalet bidrag
    summary.ts            gör fakta av statistiken och kontrollerar modellens text
    login.ts              kontrollerar användarnamn
    ports.ts              portarna: vad appen behöver från omvärlden
  data/
    parse-github.ts       gränsen: kontrollerar GitHubs svar
    github-live.ts        adapter som anropar /api/github
    github-fake.ts        adapter med påhittad data
    writer-live.ts        adapter som anropar /api/summary
    writer-fake.ts        adapter med en färdig text
  ui/
    router.ts             översätter adressen till en vy
    render.ts             ritar sidan och tar emot klick
  main.ts                 kopplar ihop delarna, väljer adaptrar och vägar
netlify/functions/
  github.ts               har GitHub-token, hämtar året
  summary.ts              har nyckeln till OpenRouter, skriver texten
netlify.toml              vilka adresser som går till funktionerna och vilka till appen
docs/uppgift.md           uppgiften
```

## Vägarna

| Adress | Vy |
|---|---|
| `/` | formuläret |
| `/u/:login` | någons år, till exempel `/u/anna?ton=roast` |
| allt annat | sidan finns inte |

Adressen går att dela. Skickar du `/u/anna` till någon ser hen samma år.

Routern i `ui/router.ts` är skriven för hand, utan bibliotek. Den gör fyra saker: matchar adressen mot vägarna, fångar klick på länkar, byter adress med `history.pushState` och lyssnar på `popstate`, så att bakåt och framåt fungerar. Läs filen, den är cirka 80 rader.

Adressen är data utifrån. `main.ts` kontrollerar användarnamnet innan något hämtas, och tonen blir hyllning om den är okänd.

Byter man sida medan ett år laddas ska det gamla svaret inte rita över den nya sidan. Varje sidbyte får därför ett nummer, och `showYear` ritar bara om numret fortfarande stämmer.

## Det här saknas, och är ert att bygga

- **Statistiken.** `domain/stats.ts` räknar bara fram antalet bidrag. Allt annat räknar ni fram själva, med rena funktioner: till exempel den längsta sviten, den bästa dagen och de mest använda språken. Datan finns redan. `GitHubYear` i `domain/year.ts` har varje dag i året och varje repo.
- **Vyerna.** Varje ny siffra ska synas på sidan, i `ui/render.ts`. Den ska också bli ett faktum till modellen, i `toFacts` i `domain/summary.ts`.
- **Det sparade.** Appen ska spara år i `localStorage`, bakom en egen port i `domain/ports.ts` och en adapter i `data/`. Det som läses därifrån är data utifrån och ska kontrolleras.
- **En tredje väg.** En sida som visar de sparade åren. Ni lägger till vägen i `main.ts` och vyn i `ui/`.
- **Det som gör appen till er egen.** Se idéerna i uppgiften.

`style.css` är en enkel grund, så att sidan går att läsa. Designen är er.

## Reglerna

- `domain/` importerar ingenting från `data/` eller `ui/`.
- `ui/` importerar ingenting från `data/`.
- Bara `main.ts` känner till alla delar.

ESLint kontrollerar reglerna. Prova att importera något från `data/` i `domain/stats.ts` och kör `npm run check`.

## Vägen genom appen

1. Användaren skriver ett namn och väljer ton (`ui/`). Appen går till `/u/:login`.
2. Routern visar vyn, och `main.ts` ber GitHub-källan om året.
3. Svaret är `unknown` tills `parse-github.ts` har kontrollerat det och gjort om det till domänens typ.
4. Domänen räknar fram statistiken och gör den till meningar med fakta. I startrepot är det en enda mening.
5. Skribenten får bara meningarna och skriver en text.
6. Domänen kontrollerar att varje siffra i texten finns i fakta. Annars visas inte texten.
7. Statistiken visas även om modellen inte svarar.

## Domänen äger sanningen

Modellen får fakta som "Anna gjorde 412 bidrag på GitHub under 2026". Om modellen ändå skriver "du gjorde 900 bidrag" stoppar domänen texten, eftersom 900 inte finns i fakta.

Prova själv: lägg till en påhittad siffra i texten i `data/writer-fake.ts`.

Kontrollen är enkel med flit. Den letar bara efter siffror. Skriver modellen "3 662" med mellanslag blir det två siffror, 3 och 662, och texten stoppas fast den är rätt. Hur man gör kontrollen bättre är ett bra beslut att ta i gruppen.

## Var nycklarna bor

Nycklarna ligger i `.env` utan `VITE_`-prefix. Då når de bara servern och hamnar aldrig i webbläsaren.

Webbläsaren anropar bara våra egna funktioner, `/api/github` och `/api/summary`. Det är funktionerna som pratar med GitHub och OpenRouter. Lokalt kör Vite funktionerna åt oss, se `vite.config.ts`. På Netlify körs samma filer som serverless-funktioner.

GitHubs GraphQL-API svarar inte alls utan token. Därför måste anropet gå via servern.

Kontrollera själv: kör `npm run build` och sök efter nycklarna i `dist/`. De ska inte finnas där.

## Publicera på Netlify

1. Lägg upp repot på GitHub och koppla det till Netlify.
2. Lägg in `GITHUB_TOKEN` och `OPENROUTER_API_KEY` under Environment variables i Netlify.
3. Netlify bygger med `npm run build`. Reglerna i `netlify.toml` skickar `/api/...` till funktionerna och alla andra adresser till `index.html`, där routern tar över.
