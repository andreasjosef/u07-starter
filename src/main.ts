import { isValidLogin } from "./domain/login";
import type { GitHubSource, Writer } from "./domain/ports";
import { computeStats } from "./domain/stats";
import { judgeSummary, parseTone, toFacts, type Summary, type Tone } from "./domain/summary";
import { githubFake } from "./data/github-fake";
import { githubLive } from "./data/github-live";
import { writerFake } from "./data/writer-fake";
import { writerLive } from "./data/writer-live";
import { renderError, renderForm, renderLoading, renderNotFound, renderResult } from "./ui/render";
import { createRouter } from "./ui/router";

// main.ts är den enda filen som känner till alla delar.
// Här väljs adaptrarna och här kopplas vägarna till vyerna.

// /?source=live använder GitHub och modellen, /?source=fake de falska.
// Valet sparas i fliken, så att det följer med när man byter sida.
const sourceParam = new URLSearchParams(location.search).get("source");
if (sourceParam) sessionStorage.setItem("source", sourceParam);
const live = sessionStorage.getItem("source") === "live";

const github: GitHubSource = live ? githubLive : githubFake;
const writer: Writer = live ? writerLive : writerFake;

function find(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Hittar inte ${selector} i index.html.`);
  return element;
}

const app = find("#app");
find("#source").textContent = `Källor: ${github.name} och ${writer.name}`;

// Varje sidbyte får ett nummer. Byter användaren sida medan ett år laddas
// ska det gamla svaret inte rita över den nya sidan.
let currentPage = 0;

function page<A extends unknown[]>(view: (...args: A) => void): (...args: A) => void {
  return (...args) => {
    currentPage++;
    view(...args);
  };
}

// Två vägar finns. Den tredje, sidan med de sparade åren, är er att bygga.
const router = createRouter(
  [
    { path: "/", view: page(() => showForm()) },
    {
      path: "/u/:login",
      view: page(({ login }, query) => {
        // Adressen är data utifrån. Ett ogiltigt namn ger sidan finns inte.
        if (isValidLogin(login)) void showYear(login, parseTone(query.get("ton")));
        else renderNotFound(app);
      }),
    },
  ],
  page(() => renderNotFound(app)),
);

function showForm(): void {
  renderForm(app, {
    onSubmit: (login, tone) => router.navigate(`/u/${encodeURIComponent(login)}?ton=${tone}`),
  });
}

async function showYear(login: string, tone: Tone): Promise<void> {
  const thisPage = currentPage;
  const stillCurrent = () => thisPage === currentPage;

  try {
    renderLoading(app, "Hämtar året från GitHub …");
    const stats = computeStats(await github.getYear(login));
    if (!stillCurrent()) return;

    renderLoading(app, "Skriver sammanfattningen …");
    const facts = toFacts(stats);
    let summary: Summary;
    try {
      summary = judgeSummary(await writer.write(facts, tone), facts);
    } catch (error) {
      // Statistiken visas även om modellen inte svarar.
      summary = { kind: "missing", reason: error instanceof Error ? error.message : "okänt fel." };
    }
    if (!stillCurrent()) return;

    renderResult(app, { stats, summary, tone });
  } catch (error) {
    if (!stillCurrent()) return;
    renderError(app, error instanceof Error ? error.message : "Något gick fel.");
  }
}

router.start();
