import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { isAxiosError } from 'axios';
import { SESSION_EXPIRED_EVENT } from '../services/api';
import * as authService from '../services/authService';
import { tokenStore } from '../services/tokenStore';
import type { AdminProfile } from '../types/auth';
import {
  AuthContext,
  NOT_ADMIN_MESSAGE,
  type AuthStatus,
} from './auth-context';

// Shared across StrictMode's double effect run, so the refresh token
// is rotated only once per page load.
let restorePromise: Promise<AdminProfile | null> | null = null;

async function restoreAdminSession(): Promise<AdminProfile | null> {
  const storedRefresh = tokenStore.getRefreshToken();

  if (!storedRefresh) {
    return null;
  }

  let rotatedRefreshToken: string | null = null;

  try {
    const tokens = await authService.refresh(storedRefresh);

    rotatedRefreshToken = tokens.refreshToken;

    // Save both tokens immediately: the old refresh token is now dead,
    // and the interceptor reads the access token from the store.
    tokenStore.setRefreshToken(tokens.refreshToken);
    tokenStore.setAccessToken(tokens.accessToken);

    return await authService.getAdminProfile();
  } catch (error) {
    // Revoke the rotated session if profile verification fails.
    if (rotatedRefreshToken) {
      await authService.logout(rotatedRefreshToken).catch(() => undefined);
    }

    tokenStore.clear();
    throw error;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  // Restore a session on page load.
  useEffect(() => {
    let cancelled = false;

    async function restore() {
      try {
        restorePromise ??= restoreAdminSession().finally(() => {
          restorePromise = null;
        });

        const profile = await restorePromise;

        if (cancelled) return;

        setAdmin(profile);
        setStatus(profile ? 'authenticated' : 'unauthenticated');
      } catch {
        if (cancelled) return;

        setAdmin(null);
        setStatus('unauthenticated');
      }
    }

    void restore();

    return () => {
      cancelled = true;
    };
  }, []);

  // api.ts cannot touch React state, so it announces a dead session
  // with a browser event and we react to it here.
  useEffect(() => {
    function onSessionExpired() {
      setAdmin(null);
      setStatus('unauthenticated');
    }

    window.addEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
    return () =>
      window.removeEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    const session = await authService.login({ identifier, password });

    // The interceptor reads the access token from the store.
    tokenStore.setAccessToken(session.accessToken);

    try {
      const profile = await authService.getAdminProfile();

      // The refresh token is stored only after admin access is confirmed.
      tokenStore.setRefreshToken(session.refreshToken);
      setAdmin(profile);
      setStatus('authenticated');
    } catch (error) {
      await authService.logout(session.refreshToken).catch(() => undefined);
      tokenStore.clear();

      if (isAxiosError(error) && error.response?.status === 403) {
        throw new Error(NOT_ADMIN_MESSAGE, { cause: error });
      }

      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = tokenStore.getRefreshToken();

    if (refreshToken) {
      await authService.logout(refreshToken).catch(() => undefined);
    }

    tokenStore.clear();
    setAdmin(null);
    setStatus('unauthenticated');
  }, []);

  const value = useMemo(
    () => ({ admin, status, login, logout }),
    [admin, status, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
