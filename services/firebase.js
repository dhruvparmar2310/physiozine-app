import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: "AIzaSyDJ_VgeAUct7OHXkFiV4RsZngIeAwvALeE",
  authDomain: "physiozine-2f6ea.firebaseapp.com",
  projectId: "physiozine-2f6ea",
  storageBucket: "physiozine-2f6ea.firebasestorage.app",
  messagingSenderId: "526404207963",
  appId: "1:526404207963:web:ecdf3e9294a5c22cc0867e",
  measurementId: "G-HKC451194D"
};

const config = {
  apiKey: firebaseConfig.apiKey,
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  appId: firebaseConfig.appId,
};

function createAuth() {
  const app = getApps().length ? getApp() : initializeApp(config);

  if (Platform.OS === 'web') {
    return getAuth(app);
  }

  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (e) {
    // Fast Refresh re-runs this file; auth is already initialized
    return getAuth(app);
  }
}

// auth stays null until the config is filled in, so the app still runs.
export const auth = config.apiKey ? createAuth() : null;