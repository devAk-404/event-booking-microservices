import { apiClient, unwrap } from '../api/client';
import type { AuthResponse, User } from '../types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  name: string;
}

export async function login(payload: LoginPayload) {
  return unwrap<AuthResponse>(
    await apiClient.post('/auth/login', payload)
  );
}

export async function register(payload: RegisterPayload) {
  return unwrap<AuthResponse>(
    await apiClient.post('/auth/register', payload)
  );
}

export async function getCurrentUser() {
  return unwrap<User>(
    await apiClient.get('/auth/me')
  );
}

export async function refreshAccessToken() {
  return unwrap<{ accessToken: string }>(
    await apiClient.post('/auth/refresh')
  );
}

export async function logout() {
  return unwrap<{ message: string }>(
    await apiClient.post('/auth/logout')
  );
}