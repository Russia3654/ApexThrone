// Where to go after signing in. Only an invitation link is accepted
// (the token is 64 hex characters, like the backend checks), so a crafted
// ?next= can never send a user to another page or another site.
const DEFAULT_PATH = '/dashboard';
const INVITE_PATH = /^\/invite\/[a-f0-9]{64}$/;

export function safeNext(value: string | null): string {
  return value !== null && INVITE_PATH.test(value) ? value : DEFAULT_PATH;
}

// "?next=..." to add to the sign in and register links; empty for the default.
export function nextQuery(next: string): string {
  return next === DEFAULT_PATH ? '' : `?next=${encodeURIComponent(next)}`;
}
