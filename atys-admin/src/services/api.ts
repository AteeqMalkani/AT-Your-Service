import axios, { isAxiosError, type InternalAxiosRequestConfig } from 'axios';
import { tokenStore } from './tokenStore';
import type { RefreshResponse } from '../types/auth';

const baseURL = import.meta.env.VITE_API_BASE_URL;

if (!baseURL) {
  throw new Error('VITE_API_BASE_URL is not set.');
}

export const SESSION_EXPIRED_EVENT = 'atys:session-expired';

const clientConfig = {
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
};

export const api = axios.create(clientConfig);

// Plain client with no interceptors, used only for refreshing.
const refreshClient = axios.create(clientConfig);

api.interceptors.request.use((config) => {
  const token = tokenStore.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string> | null = null;

function refreshAccessToken(): Promise<string> {
  refreshPromise ??= (async () => {
    const refreshToken = tokenStore.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token.');
    }
    const { data } = await refreshClient.post<RefreshResponse>(
      '/auth/refresh',
      { refreshToken },
    );
    tokenStore.setAccessToken(data.accessToken);
    tokenStore.setRefreshToken(data.refreshToken);
    return data.accessToken;
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const AUTH_PATHS = ['/auth/login', '/auth/refresh', '/auth/logout'];

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (
      !isAxiosError(error) ||
      error.response?.status !== 401 ||
      !error.config
    ) {
      throw error;
    }

    const original = error.config as RetriableConfig;
    const url = original.url ?? '';

    if (original._retry || AUTH_PATHS.some((path) => url.startsWith(path))) {
      throw error;
    }
    original._retry = true;

    try {
      await refreshAccessToken();
    } catch {
      tokenStore.clear();
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      throw error;
    }

    return api(original);
  },
);
