import axios from 'axios';
import { toast } from 'sonner';
import type { ApiEnvelope, ApiErrorPayload } from '../types';
import { clearSessionStorage, tokenStorage } from '../utils/storage';
import { authStore } from '../store/auth.store';

const REQUEST_CORRELATION_ID = 'x-request-correlation-id';

function createCorrelationId() {
  return crypto.randomUUID();
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api',
  timeout: 12_000,
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const token = authStore.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const existingCorrelationId =
    config.headers['x-correlation-id'] ??
    config.headers['X-Correlation-ID'] ??
    config.headers[REQUEST_CORRELATION_ID];

  const correlationId =
    existingCorrelationId?.toString() || createCorrelationId();
  config.headers['x-correlation-id'] = correlationId;
  config.headers[REQUEST_CORRELATION_ID] = correlationId;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED' ? 'Request timed out' : undefined) ||
      (error.message === 'Network Error' ? 'Gateway unavailable' : undefined) ||
      'Request failed';

    const apiError: ApiErrorPayload = {
      message,
      status,
      errors: error.response?.data?.errors,
      correlationId:
        error.response?.headers?.['x-correlation-id'] ||
        error.config?.headers?.['x-correlation-id'],
    };

    if (status === 401) {
      authStore.clear();
      toast.error(message || 'Session expired. Please sign in again.');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/login');
      }
    } else if (status === 403) {
      toast.error(
        message || 'You do not have permission to perform this action.'
      );
    } else if (status === 404) {
      toast.error(message || 'The requested resource was not found.');
    } else if (status === 409) {
      toast.error(
        message || 'Conflict detected. Please refresh and try again.'
      );
    } else if (status && status >= 500) {
      toast.error(message || 'Service unavailable. Please try again shortly.');
    } else {
      toast.error(message);
    }

    return Promise.reject(apiError);
  }
);

export function unwrap<T>(response: { data: ApiEnvelope<T> | T }): T {
  const body = response.data;
  if (body && typeof body === 'object' && 'data' in body && 'success' in body) {
    return (body as ApiEnvelope<T>).data;
  }
  return body as T;
}
