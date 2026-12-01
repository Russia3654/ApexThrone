import { Credentials } from '../types/api';

export type CredentialsMode = 'login' | 'register';

// same rules as UserAuthController: this is only quick feedback, PHP decides
export function credentialsError(
  mode: CredentialsMode,
  { username, password }: Credentials,
): string | null {
  if (mode === 'login') {
    return username === '' || password === '' ? 'Enter your username and password.' : null;
  }
  if (!/^[A-Za-z0-9_]{3,30}$/.test(username)) {
    return 'Username: 3 to 30 letters, numbers or underscores.';
  }
  if (password.length < 8 || password.length > 72) {
    return 'Password: 8 to 72 characters.';
  }
  return null;
}
