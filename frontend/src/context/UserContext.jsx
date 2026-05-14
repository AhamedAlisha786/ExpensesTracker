import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { KEYS, LS, encodePassword } from "@/lib/storage.js";

const Ctx = createContext(null);

const defaultSettings = { theme: "dark", currency: "INR" };

// Seed a default admin account on first load
const seedAdmin = () => {
  const users = LS.get(KEYS.users, []);
  if (!users.some((u) => u.email === "admin@lumen.app")) {
    users.push({
      name: "Lumen Admin",
      email: "admin@lumen.app",
      password: encodePassword("admin123"),
      role: "admin",
      createdAt: new Date().toISOString(),
    });
    LS.set(KEYS.users, users);
  }
};
seedAdmin();

export function UserProvider({ children }) {
  const [user, setUser] = useState(() => LS.get(KEYS.current, null));
  const [settings, setSettingsState] = useState(() =>
    user ? LS.get(KEYS.settings(user.email), defaultSettings) : defaultSettings
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    if (user) LS.set(KEYS.settings(user.email), settings);
  }, [settings, user]);

  const setSettings = useCallback((s) => setSettingsState(s), []);

  const login = useCallback((email, password) => {
    const users = LS.get(KEYS.users, []);
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) return { ok: false, error: "No account found with that email." };
    if (found.password !== encodePassword(password))
      return { ok: false, error: "Incorrect password." };
    LS.set(KEYS.current, found);
    setUser(found);
    setSettingsState(LS.get(KEYS.settings(found.email), defaultSettings));
    return { ok: true, user: found };
  }, []);

  const register = useCallback((name, email, password) => {
    const users = LS.get(KEYS.users, []);
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase()))
      return { ok: false, error: "Email already registered." };
    const newUser = {
      name,
      email,
      password: encodePassword(password),
      role: "user",
      createdAt: new Date().toISOString(),
    };
    LS.set(KEYS.users, [...users, newUser]);
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    LS.remove(KEYS.current);
    setUser(null);
  }, []);

  const isAdmin = user?.role === "admin";

  const value = useMemo(
    () => ({ user, isAdmin, settings, setSettings, login, register, logout }),
    [user, isAdmin, settings, setSettings, login, register, logout]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useUser() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useUser must be used inside UserProvider");
  return c;
}
