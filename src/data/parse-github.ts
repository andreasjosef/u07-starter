import type { ContributionDay, GitHubYear, RepoContribution } from "../domain/year";
import { isRecord } from "./guards";

// Gränsen för GitHub: svaret är unknown tills det är kontrollerat.
// Här översätts GitHubs format till domänens typ GitHubYear.
// Resten av appen behöver inte veta hur GitHubs svar ser ut.

function toDay(value: unknown): ContributionDay | undefined {
  if (!isRecord(value)) return undefined;
  const { date, contributionCount } = value;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return undefined;
  if (typeof contributionCount !== "number" || contributionCount < 0) return undefined;
  return { date, count: contributionCount };
}

function toRepo(value: unknown): RepoContribution | undefined {
  if (!isRecord(value) || !isRecord(value.repository) || !isRecord(value.contributions)) return undefined;
  const { name, primaryLanguage } = value.repository;
  const { totalCount } = value.contributions;
  if (typeof name !== "string" || typeof totalCount !== "number") return undefined;
  const language = isRecord(primaryLanguage) && typeof primaryLanguage.name === "string" ? primaryLanguage.name : null;
  return { repo: name, language, commits: totalCount };
}

function isDefined<T>(value: T | undefined): value is T {
  return value !== undefined;
}

export function parseGitHubYear(data: unknown): GitHubYear {
  if (!isRecord(data) || !isRecord(data.data)) throw new Error("Oväntat svar från GitHub.");

  const user = data.data.user;
  if (user === null) throw new Error("Användaren finns inte på GitHub.");
  if (!isRecord(user) || typeof user.login !== "string") throw new Error("Oväntat svar från GitHub.");

  const collection = user.contributionsCollection;
  if (!isRecord(collection) || !isRecord(collection.contributionCalendar)) {
    throw new Error("Svaret saknar bidragskalendern.");
  }

  const weeks = collection.contributionCalendar.weeks;
  if (!Array.isArray(weeks)) throw new Error("Svaret saknar veckor.");

  const days = weeks
    .flatMap((week: unknown) => (isRecord(week) && Array.isArray(week.contributionDays) ? week.contributionDays : []))
    .map(toDay)
    .filter(isDefined);

  const repos = Array.isArray(collection.commitContributionsByRepository)
    ? collection.commitContributionsByRepository.map(toRepo).filter(isDefined)
    : [];

  return {
    login: user.login,
    name: typeof user.name === "string" ? user.name : null,
    days,
    repos,
  };
}
