import type { Tone } from "./summary";
import type { GitHubYear } from "./year";

// Portarna: vad appen behöver från omvärlden, inte hur det hämtas.
// Varje adapter i data/ uppfyller en av typerna.

export type GitHubSource = {
  name: string;
  getYear(login: string): Promise<GitHubYear>;
};

export type Writer = {
  name: string;
  write(facts: string[], tone: Tone): Promise<string>;
};
