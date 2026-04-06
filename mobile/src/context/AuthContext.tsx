import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { DEMO_ACCOUNTS, normalizeEmail } from '../auth/demoAccounts';
import { clearSession, saveSession } from '../auth/sessionStorage';
import type { Session, UserRole } from '../auth/types';

type AuthContextValue = {
  session: Session | null;
  ready: boolean;
  signIn: (email: string, password: string, role: UserRole) => Promise<{ ok: true } | { ok: false; message: string }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  // Siempre arrancar en pantalla de acceso: no restaurar sesión al abrir la app.
  useEffect(() => {
    let alive = true;
    void (async () => {
      await clearSession();
      if (alive) {
        setSession(null);
        setReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string, role: UserRole) => {
    const key = normalizeEmail(email);
    const account = DEMO_ACCOUNTS[key];
    if (!account) {
      return { ok: false as const, message: 'Usuario no reconocido. Usa una cuenta de demostración válida.' };
    }
    if (account.password !== password) {
      return { ok: false as const, message: 'Contraseña incorrecta.' };
    }
    if (account.role !== role) {
      return {
        ok: false as const,
        message: 'El tipo de usuario seleccionado no coincide con esta cuenta.',
      };
    }
    const next: Session = {
      role: account.role,
      email: key,
      displayName: account.displayName,
      userId: account.userId,
      givenName: account.givenName,
    };
    await saveSession(next);
    setSession(next);
    return { ok: true as const };
  }, []);

  const signOut = useCallback(async () => {
    await clearSession();
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ session, ready, signIn, signOut }),
    [session, ready, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return ctx;
}
