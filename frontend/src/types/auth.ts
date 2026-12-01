import { Admin, Credentials } from './api';
import { User } from './teams';

export type AuthState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'anonymous' }
  | { status: 'authenticated'; admin: Admin };

export type AuthContextValue = {
  state: AuthState;
  signIn: (credentials: Credentials) => Promise<void>;
  signOut: () => Promise<void>;
};

export type UserAuthState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'anonymous' }
  | { status: 'authenticated'; user: User };

export type UserAuthContextValue = {
  state: UserAuthState;
  signIn: (credentials: Credentials) => Promise<void>;
  signUp: (credentials: Credentials) => Promise<void>;
  signOut: () => Promise<void>;
};
