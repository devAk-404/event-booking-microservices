import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { authStore } from '../store/auth.store';

import {
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  refreshAccessToken as refreshRequest,
  register as registerRequest,
} from '../services/auth.service';

import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (payload: {
    email: string;
    password: string;
  }) => Promise<User>;

  register: (payload: {
    name: string;
    email: string;
    password: string;
  }) => Promise<void>;

  logout: () => Promise<void>;

  hasRole: (roles?: User['role'][]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);

  const [token, setToken] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        /**
         * Refresh token comes automatically
         * from HttpOnly cookie.
         */
        const refreshResponse = await refreshRequest();

        const accessToken = refreshResponse.accessToken;

        if (!active) return;

        authStore.setToken(accessToken);
        setToken(accessToken);

        const currentUser = await getCurrentUser();

        if (!active) return;

        setUser(currentUser);
      } catch {
        if (!active) return;

        setUser(null);
        authStore.setToken(null);
        setToken(null);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const persist = (accessToken: string, currentUser: User) => {
    authStore.setToken(accessToken);
    setToken(accessToken);
    setUser(currentUser);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      user,

      token,

      isLoading,

      isAuthenticated: Boolean(token && user),

      login: async (payload) => {
        const data = await loginRequest(payload);

        persist(data.accessToken, data.user);

        return data.user;
      },

      register: async (payload) => {
        const data = await registerRequest(payload);

        persist(data.accessToken, data.user);
      },

      logout: async () => {
        try {
          await logoutRequest();
        } finally {
          authStore.setToken(null);
          setToken(null);
          setUser(null);
        }
      },

      hasRole: (roles) =>
        !roles?.length || Boolean(user && roles.includes(user.role)),
    }),
    [user, token, isLoading]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    );
  }

  return context;
}