import type { GitHubSource } from "../domain/ports";
import { errorMessage } from "./guards";
import { parseGitHubYear } from "./parse-github";

// Den riktiga GitHub-adaptern. Anropar vår egen funktion, som har GitHub-token.

export const githubLive: GitHubSource = {
  name: "GitHub via /api/github",
  async getYear(login) {
    const response = await fetch(`/api/github?login=${encodeURIComponent(login)}`);
    const data: unknown = await response.json().catch(() => null);
    if (!response.ok) throw new Error(errorMessage(data, `Servern svarade ${response.status}.`));
    return parseGitHubYear(data);
  },
};
