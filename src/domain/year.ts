// Domänens typer: ett år på GitHub, i den form appen vill ha det.
// Ingen DOM, ingen fetch, inga importer från data/ eller ui/.

export type ContributionDay = {
  date: string; // "2026-03-12"
  count: number;
};

export type RepoContribution = {
  repo: string;
  language: string | null;
  commits: number;
};

export type GitHubYear = {
  login: string;
  name: string | null;
  days: ContributionDay[]; // varje dag i året, i ordning
  repos: RepoContribution[];
};
