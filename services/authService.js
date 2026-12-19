import * as LocalAuthentication from 'expo-local-authentication';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { useEffect, useState } from 'react';

import {
  getBiometricCredentialForUser,
  resetPublicMode,
  saveBiometricCredentialForUser,
  setAppUnlocked,
  setState,
} from '../store/appStore';
import { auth } from './firebase';

export function useUser() {
  const [user, setUser] = useState(auth?.currentUser ?? null);
  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (!nextUser || nextUser.isAnonymous) {
        resetPublicMode();
      }
    });
  }, []);
  return user;
}

export async function signIn(email, password) {
  const cleanEmail = email.trim();
  const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
  await saveBiometricCredentialForUser(cleanEmail, password);
  setAppUnlocked(true);
  return cred;
}

export async function signUp(email, password) {
  const cleanEmail = email.trim();
  const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  await saveBiometricCredentialForUser(cleanEmail, password);
  setAppUnlocked(true);
  return cred;
}

export async function signInGuest() {
  resetPublicMode();
  if (auth) {
    try {
      return await signInAnonymously(auth);
    } catch {
      return null;
    }
  }
  return null;
}

export const resetPassword = (email) => sendPasswordResetEmail(auth, email);

export async function logOut() {
  resetPublicMode();
  if (auth?.currentUser) {
    try {
      await signOut(auth);
    } catch {
      // Ignore sign-out errors during teardown
    }
  }
}

export async function logoutOnAppClose() {
  resetPublicMode();
  if (auth?.currentUser) {
    try {
      await signOut(auth);
    } catch {
      // Ignore errors while backgrounding/closing
    }
  }
}

export const updateName = (displayName) => updateProfile(auth.currentUser, { displayName });

export async function canUseBiometrics() {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    return Boolean(hasHardware && isEnrolled);
  } catch {
    return false;
  }
}

export async function authenticateBiometric(promptMessage = 'Authenticate to access PhysioZine') {
  try {
    const available = await canUseBiometrics();
    if (!available) {
      return { success: false, reason: 'unavailable' };
    }
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'Use password',
      disableDeviceFallback: false,
    });
    if (result.success) {
      setAppUnlocked(true);
      return { success: true };
    }
    return { success: false, reason: result.error || 'cancelled' };
  } catch {
    return { success: false, reason: 'error' };
  }
}

export async function signInWithBiometrics(emailHint = '') {
  if (!auth) {
    return { ok: false, message: 'Sign-in is not set up yet. Add your Firebase config.' };
  }

  const available = await canUseBiometrics();
  if (!available) {
    return { ok: false, message: 'Fingerprint/biometric authentication is not available on this device.' };
  }

  const savedCred = await getBiometricCredentialForUser(emailHint);
  if (!savedCred) {
    return {
      ok: false,
      message: 'Sign in once with email and password first so fingerprint login can be linked to your account.',
    };
  }

  const bioResult = await LocalAuthentication.authenticateAsync({
    promptMessage: `Sign in to PhysioZine (${savedCred.email})`,
    cancelLabel: 'Cancel',
    disableDeviceFallback: false,
  });

  if (!bioResult.success) {
    return { ok: false, message: 'Fingerprint verification was cancelled or failed.' };
  }

  await signInWithEmailAndPassword(auth, savedCred.email, savedCred.password);
  setState({ biometricEnabled: true, lastBiometricEmail: savedCred.email });
  setAppUnlocked(true);
  return { ok: true, email: savedCred.email };
}