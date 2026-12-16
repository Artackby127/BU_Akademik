import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getStoredTokens, setStoredTokens } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const tokens = getStoredTokens();
    if (!tokens?.access) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await api.getMe();
      setUser(me);
    } catch {
      setStoredTokens(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (username, password) => {
    const tokens = await api.login({ username, password });
    setStoredTokens(tokens);
    const me = await api.getMe();
    setUser(me);
    return me;
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    if (!res?.pending_approval) {
      await login(payload.username, payload.password);
    }
    return res;
  };

  const logout = () => {
    setStoredTokens(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
