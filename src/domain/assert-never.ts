export function assertNever(value: never): never {
  throw new Error(`Okänt fall: ${JSON.stringify(value)}`);
}
