import type { ContributionDay, GitHubYear } from "./year";

// Statistiken räknas fram här, med rena funktioner.
// Det här är sanningen om året. Modellen får bara formulera den.
//
// Startrepot räknar fram en enda sak: antalet bidrag. Resten är ert.
// Allt ni behöver finns redan i GitHubYear: varje dag i året och varje repo.
// Till exempel den längsta sviten, den bästa dagen och de mest använda språken.

export type YearStats = {
  login: string;
  displayName: string;
  year: number;
  total: number;
};

export function total(days: ContributionDay[]): number {
  return days.reduce((sum, day) => sum + day.count, 0);
}

export function computeStats(year: GitHubYear): YearStats {
  return {
    login: year.login,
    displayName: year.name ?? year.login,
    year: Number(year.days[0]?.date.slice(0, 4) ?? new Date().getFullYear()),
    total: total(year.days),
  };
}
