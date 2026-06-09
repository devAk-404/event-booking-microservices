import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  getCurrentUser,
  login as loginRequest,
  register as registerRequest,
} from '../services/auth.service';
import type { User } from '../types';
import {
  clearSessionStorage,
  refreshTokenStorage,
  tokenStorage,
  userStorage,
} from '../utils/storage';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: { email: string; password: string }) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
  }) => Promise<void>;
  logout: () => void;
  hasRole: (roles?: User['role'][]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => userStorage.get());
  const [token, setToken] = useState<string | null>(() => tokenStorage.get());
  const [isLoading, setIsLoading] = useState(Boolean(tokenStorage.get()));

  useEffect(() => {
    let active = true;
    async function restore() {
      const savedToken = tokenStorage.get();
      if (!savedToken) {
        setIsLoading(false);
        return;
      }
      try {
        const currentUser = await getCurrentUser();
        if (!active) return;
        userStorage.set(currentUser);
        setUser(currentUser);
        setToken(savedToken);
      } catch {
        if (!active) return;
        clearSessionStorage();
        setUser(null);
        setToken(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    restore();
    return () => {
      active = false;
    };
  }, []);

  const persist = (
    nextToken: string,
    nextUser: User,
    nextRefreshToken?: string
  ) => {
    tokenStorage.set(nextToken);
    if (nextRefreshToken) refreshTokenStorage.set(nextRefreshToken);
    userStorage.set(nextUser);
    setToken(nextToken);
    setUser(nextUser);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(token && user),
      login: async (payload) => {
        const data = await loginRequest(payload);
        persist(data.accessToken, data.user, data.refreshToken);
        return data.user;
      },
      register: async (payload) => {
        const data = await registerRequest(payload);
        persist(data.accessToken, data.user, data.refreshToken);
      },
      logout: () => {
        clearSessionStorage();
        setToken(null);
        setUser(null);
      },
      hasRole: (roles) =>
        !roles?.length || Boolean(user && roles.includes(user.role)),
    }),
    [isLoading, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
