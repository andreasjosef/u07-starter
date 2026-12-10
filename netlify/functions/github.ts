import { isValidLogin } from "../../src/domain/login";

// Serverless-funktion: hämtar årets bidrag från GitHubs GraphQL-API.
// GitHubs GraphQL-API kräver en token, och den får bara finnas här på servern.
// Funktionen skickar GitHubs svar vidare. Frontend kontrollerar det vid gränsen.

const QUERY = `
query ($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
    name
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        weeks { contributionDays { date contributionCount } }
      }
      commitContributionsByRepository(maxRepositories: 25) {
        repository { name primaryLanguage { name } }
        contributions { totalCount }
      }
    }
  }
}`;

function error(status: number, message: string): Response {
  return Response.json({ error: message }, { status });
}

export default async (request: Request): Promise<Response> => {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return error(500, "GITHUB_TOKEN saknas på servern.");

  const login = new URL(request.url).searchParams.get("login") ?? "";
  if (!isValidLogin(login)) return error(400, "Ogiltigt användarnamn.");

  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "aret-i-kod",
    },
    body: JSON.stringify({ query: QUERY, variables: { login, from: from.toISOString(), to: now.toISOString() } }),
  });

  if (!response.ok) return error(502, `GitHub svarade ${response.status}.`);
  return Response.json(await response.json());
};
