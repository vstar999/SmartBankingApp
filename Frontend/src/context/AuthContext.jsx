import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";

const AuthContext = createContext(null);
const SESSION_KEY = "vivek-bank-session";
const SESSION_TTL_MS = 30 * 60 * 1000;

export function AuthProvider({ children }) {
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const timerRef = useRef(null);

  const clearSession = () => {
    window.sessionStorage.removeItem(SESSION_KEY);
    setToken("");
    setUser(null);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const scheduleAutoLogout = (expiresAt) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    const remaining = expiresAt - Date.now();
    if (remaining <= 0) {
      clearSession();
      return;
    }
    timerRef.current = window.setTimeout(() => {
      clearSession();
    }, remaining);
  };

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      if (!raw) {
        setInitializing(false);
        return;
      }
      const parsed = JSON.parse(raw);
      if (!parsed?.token || !parsed?.user || !parsed?.expiresAt || parsed.expiresAt <= Date.now()) {
        window.sessionStorage.removeItem(SESSION_KEY);
        setInitializing(false);
        return;
      }
      setToken(parsed.token);
      setUser(parsed.user);
      scheduleAutoLogout(parsed.expiresAt);
    } catch (_err) {
      window.sessionStorage.removeItem(SESSION_KEY);
    } finally {
      setInitializing(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      initializing,
      login: (authResponse) => {
        const expiresAt = Date.now() + SESSION_TTL_MS;
        const nextUser = { id: authResponse.userId, username: authResponse.username };
        setToken(authResponse.token);
        setUser(nextUser);
        window.sessionStorage.setItem(
          SESSION_KEY,
          JSON.stringify({
            token: authResponse.token,
            user: nextUser,
            expiresAt
          })
        );
        scheduleAutoLogout(expiresAt);
      },
      logout: () => clearSession()
    }),
    [token, user, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
