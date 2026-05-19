import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { sendVerificationCode } from "../services/emailService";

const AuthCtx = createContext(null);

const USERS_KEY   = "task_manager_users_v1";
const SESSION_KEY = "task_manager_session_v1";

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
  catch { return []; }
}
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}
function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || null; }
  catch { return null; }
}

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => getSession());
  const [pendingUser, setPendingUser] = useState(null);
  const [twoFactorCode, setTwoFactorCode] = useState(null);
  const [codeExpiry, setCodeExpiry] = useState(null);
  const [sending, setSending] = useState(false);

  const register = useCallback(({ name, email, password }) => {
    const users = getUsers();
    if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: "A user with this email already exists" };
    }
    const user = { id: crypto.randomUUID(), name: name.trim(), email: email.toLowerCase().trim(), password };
    saveUsers([...users, user]);
    const session = { id: user.id, name: user.name, email: user.email };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setCurrentUser(session);
    return { ok: true };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const users = getUsers();
    const user = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase().trim() && u.password === password
    );
    if (!user) return { ok: false, error: "Invalid email or password" };

    const code = generateCode();
    const expiry = Date.now() + 5 * 60 * 1000; // 5 минут

    setSending(true);
    try {
      await sendVerificationCode(user.email, code);
      setTwoFactorCode(code);
      setCodeExpiry(expiry);
      setPendingUser({ id: user.id, name: user.name, email: user.email });
      return { ok: true, requires2FA: true };
    } catch {
      return { ok: false, error: "Could not send the verification code. Try again." };
    } finally {
      setSending(false);
    }
  }, []);

  const verifyCode = useCallback((inputCode) => {
    if (!twoFactorCode || !pendingUser) return { ok: false, error: "Session expired" };
    if (Date.now() > codeExpiry) {
      setTwoFactorCode(null);
      setPendingUser(null);
      return { ok: false, error: "The code has expired. Log in again." };
    }
    if (inputCode.trim() !== twoFactorCode) {
      return { ok: false, error: "Incorrect code" };
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(pendingUser));
    setCurrentUser(pendingUser);
    setPendingUser(null);
    setTwoFactorCode(null);
    return { ok: true };
  }, [twoFactorCode, pendingUser, codeExpiry]);

  const resendCode = useCallback(async () => {
    if (!pendingUser) return { ok: false, error: "Session expired" };
    const code = generateCode();
    const expiry = Date.now() + 5 * 60 * 1000;
    setSending(true);
    try {
      await sendVerificationCode(pendingUser.email, code);
      setTwoFactorCode(code);
      setCodeExpiry(expiry);
      return { ok: true };
    } catch {
      return { ok: false, error: "Could not send the code" };
    } finally {
      setSending(false);
    }
  }, [pendingUser]);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setCurrentUser(null);
    setPendingUser(null);
    setTwoFactorCode(null);
  }, []);

  const value = useMemo(
    () => ({ currentUser, pendingUser, login, register, logout, verifyCode, resendCode, sending, isAuthenticated: !!currentUser }),
    [currentUser, pendingUser, login, register, logout, verifyCode, resendCode, sending]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
