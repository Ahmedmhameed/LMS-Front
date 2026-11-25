import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { callApi } from "../api/client";
import { onUnauthorized } from "../lib/authEvents";

import { safeStorage } from "../lib/safeStorage";

import type { User } from "../types";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const bootstrap = async () => {
    const stored = safeStorage.getItem("LMS_token");

    if (!stored) {
      setIsLoading(false);
      return;
    }

    try {
      const result = await callApi("GET", "/auth/me", { token: stored });
      if (result.error || !result.data)
        throw new Error(result.error || "No data");
      setUser(result.data as User);
      setToken(stored);
    } catch {
      safeStorage.removeItem("LMS_token");
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    bootstrap();
  }, []);

  useEffect(() => {
    return onUnauthorized(() => {
      safeStorage.removeItem("LMS_token");
      setUser(null);
      setToken(null);
    });
  }, []);

  const login = async (email: string, password: string) => {
    const result = await callApi("POST", "/auth/login", {
      body: { email, password },
    });
    if (result.error || !result.token || !result.data) {
      throw new Error(result.error || "Login failed");
    }
    safeStorage.setItem("LMS_token", result.token);
    setToken(result.token);
    const me = await callApi("GET", "/auth/me", { token: result.token });
    if (me.error || !me.data)
      throw new Error(me.error || "Failed to fetch user profile");
    setUser(me.data as User);
  };

  const register = async (name: string, email: string, password: string) => {
    const result = await callApi("POST", "/auth/register", {
      body: { name, email, password, password_confirmation: password },
    });
    if (result.error || !result.token || !result.data) {
      throw new Error(result.error || "Registration failed");
    }
    safeStorage.setItem("LMS_token", result.token);
    setToken(result.token);
    const me = await callApi("GET", "/auth/me", { token: result.token });
    if (me.error || !me.data)
      throw new Error(me.error || "Failed to fetch user profile");
    setUser(me.data as User);
  };

  const logout = async () => {
    try {
      if (token) {
        await callApi("POST", "/auth/logout", { token });
      }
    } finally {
      safeStorage.removeItem("LMS_token");
      setUser(null);
      setToken(null);
    }
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const me = await callApi("GET", "/auth/me", { token });
      if (me.data) {
        setUser(me.data as User);
      }
    } catch {
      // Keep the current user when a profile refresh fails.
    }
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  const value: AuthContextValue = {
    user,
    token,
    isLoading,
    isAuthenticated: !!user && !!token,
    login,
    register,
    logout,
    refreshUser,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
