// Användarnamn på GitHub: bokstäver, siffror och bindestreck, högst 39 tecken.
// Används både i webbläsaren och i serverless-funktionen.

const LOGIN = /^[a-z\d](?:[a-z\d-]{0,38})$/i;

export function isValidLogin(value: string): boolean {
  return LOGIN.test(value);
}
