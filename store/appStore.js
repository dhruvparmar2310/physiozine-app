import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

const KEY = 'pz:settings:v1';
const AVATAR_KEY = 'pz:avatar:v1';
const BIO_CRED_PREFIX = 'pz:bio_cred:v1:';

let state = {
  hydrated: false,
  themeMode: 'system', // 'system' | 'light' | 'dark'
  readerSize: 'medium', // 'small' | 'medium' | 'large'
  haptics: true,
  biometricEnabled: false,
  lastBiometricEmail: '',
  appUnlocked: false,
  saved: [],
  recents: [],
  avatar: null,
  displayName: '',
};

const listeners = new Set();
const PERSISTED = [
  'themeMode',
  'readerSize',
  'haptics',
  'biometricEnabled',
  'lastBiometricEmail',
  'saved',
  'recents',
  'displayName',
];

function emit() {
  listeners.forEach((l) => l());
}

export function setState(patch) {
  state = { ...state, ...patch };
  emit();
  const data = {};
  PERSISTED.forEach((k) => {
    data[k] = state[k];
  });
  AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  if ('avatar' in patch) {
    (state.avatar ? AsyncStorage.setItem(AVATAR_KEY, state.avatar) : AsyncStorage.removeItem(AVATAR_KEY)).catch(() => {});
  }
}

export async function hydrate() {
  try {
    const [raw, avatar] = await Promise.all([AsyncStorage.getItem(KEY), AsyncStorage.getItem(AVATAR_KEY)]);
    const parsed = raw ? JSON.parse(raw) : {};
    state = {
      ...state,
      ...parsed,
      biometricEnabled: Boolean(parsed.biometricEnabled),
      lastBiometricEmail: typeof parsed.lastBiometricEmail === 'string' ? parsed.lastBiometricEmail : '',
      appUnlocked: false,
      avatar: avatar || null,
      hydrated: true,
    };
  } catch {
    state = { ...state, appUnlocked: false, hydrated: true };
  }
  emit();
}

export function setAppUnlocked(unlocked) {
  state = { ...state, appUnlocked: Boolean(unlocked) };
  emit();
}

export function resetPublicMode() {
  state = { ...state, appUnlocked: false };
  emit();
}

const normalizeEmail = (email = '') => email.trim().toLowerCase();

export async function saveBiometricCredentialForUser(email, password) {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail || !password) return;
  try {
    await AsyncStorage.setItem(
      `${BIO_CRED_PREFIX}${cleanEmail}`,
      JSON.stringify({ email: cleanEmail, password })
    );
    setState({ lastBiometricEmail: cleanEmail });
  } catch {
    // Ignore storage errors
  }
}

export async function getBiometricCredentialForUser(email) {
  const cleanEmail = normalizeEmail(email) || normalizeEmail(state.lastBiometricEmail);
  if (!cleanEmail) return null;
  try {
    const raw = await AsyncStorage.getItem(`${BIO_CRED_PREFIX}${cleanEmail}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.email && parsed?.password) return parsed;
    return null;
  } catch {
    return null;
  }
}

export async function clearBiometricCredentialForUser(email) {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail) return;
  try {
    await AsyncStorage.removeItem(`${BIO_CRED_PREFIX}${cleanEmail}`);
  } catch {
    // Ignore storage errors
  }
}

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const getState = () => state;
export const useAppStore = () => useSyncExternalStore(subscribe, getState, getState);

export function toggleSaved(id) {
  const saved = state.saved.includes(id) ? state.saved.filter((s) => s !== id) : [id, ...state.saved];
  setState({ saved });
}

export function addRecent(id) {
  setState({ recents: [id, ...state.recents.filter((r) => r !== id)].slice(0, 12) });
}