import AsyncStorage from '@react-native-async-storage/async-storage';

import { getDemoAccountByEmail, normalizeEmail } from './demoAccounts';
import type { Session } from './types';

const KEY = 'auth.session.v1';

export async function loadSession(): Promise<Session | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Session;
    if (!parsed.email || !parsed.role || !parsed.displayName) return null;
    if (!parsed.userId || !parsed.givenName) {
      const acc = getDemoAccountByEmail(parsed.email);
      if (!acc) return null;
      parsed.userId = acc.userId;
      parsed.givenName = acc.givenName;
    }
    if (normalizeEmail(parsed.email) !== parsed.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveSession(session: Session): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(session));
}

export async function clearSession(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
