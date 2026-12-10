import type { GitHubSource } from "../domain/ports";
import { parseGitHubYear } from "./parse-github";

// Den falska GitHub-adaptern: påhittad data i samma format som GitHubs svar.
// Ingen token, inga anrop. Svaret går genom samma kontroll som det riktiga.

function sampleResponse(login: string): unknown {
  // Enkel slumpgenerator. Fröet kommer från namnet, så att varje namn
  // får sitt eget år, men samma år varje gång.
  let seed = [...login].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 2147483647, 7) || 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const activity = 0.5 + 0.5 * random(); // hur flitig just den här personen är

  const days = [];
  for (let date = new Date("2026-01-01"); date <= new Date("2026-11-24"); date.setUTCDate(date.getUTCDate() + 1)) {
    const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6;
    const autumn = date.getUTCMonth() >= 7; // kursen började i augusti
    const chance = (autumn ? (weekend ? 0.4 : 0.85) : 0.25) * activity;
    const count = random() < chance ? Math.ceil(random() * (autumn ? 12 : 4)) : 0;
    days.push({ date: date.toISOString().slice(0, 10), contributionCount: count });
  }

  const weeks = [];
  for (let i = 0; i < days.length; i += 7) weeks.push({ contributionDays: days.slice(i, i + 7) });

  const repo = (name: string, language: string | null, totalCount: number) => ({
    repository: { name, primaryLanguage: language ? { name: language } : null },
    contributions: { totalCount },
  });

  return {
    data: {
      user: {
        login,
        name: login.charAt(0).toUpperCase() + login.slice(1),
        contributionsCollection: {
          contributionCalendar: { weeks },
          commitContributionsByRepository: [
            repo("vaderappen", "JavaScript", 64),
            repo("traningsloggen", "TypeScript", 51),
            repo("u06-inlamning", "TypeScript", 88),
            repo("portfolio", "CSS", 23),
            repo("dotfiles", null, 9),
          ],
        },
      },
    },
  };
}

export const githubFake: GitHubSource = {
  name: "falsk GitHub-data",
  async getYear(login) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return parseGitHubYear(sampleResponse(login));
  },
};
