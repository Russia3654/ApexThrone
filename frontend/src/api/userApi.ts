import { Credentials } from '../types/api';
import { User, UserResponse } from '../types/teams';
import { ApiError, apiGet, apiPost } from './client';
import { USE_MOCK } from './config';

export async function getCurrentUser(): Promise<User | null> {
  // mock mode has no team accounts
  if (USE_MOCK) {
    return null;
  }
  try {
    const { user } = await apiGet<UserResponse>('/user/me');
    return user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

export async function registerUser(credentials: Credentials): Promise<User> {
  const { user } = await apiPost<UserResponse>('/user/register', credentials);
  return user;
}

export async function loginUser(credentials: Credentials): Promise<User> {
  const { user } = await apiPost<UserResponse>('/user/login', credentials);
  return user;
}

export async function logoutUser(): Promise<void> {
  await apiPost('/user/logout');
}
