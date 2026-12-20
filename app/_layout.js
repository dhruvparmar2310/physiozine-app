import { BigShouldersDisplay_900Black } from '@expo-google-fonts/big-shoulders-display';
import {
  InterTight_400Regular,
  InterTight_500Medium,
  InterTight_600SemiBold,
  InterTight_700Bold,
} from '@expo-google-fonts/inter-tight';
import { useFonts } from 'expo-font';
import { router, Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AUTH_ENABLED } from '../constants/features';
import BiometricLockGate from '../components/BiometricLockGate';
import SplashOverlay from '../components/SplashOverlay';
import UpdateGate from '../components/UpdateGate';
import { brand } from '../constants/theme';
import { useTheme } from '../hooks/useTheme';
import { logoutOnAppClose } from '../services/authService';
import { hydrate, useAppStore } from '../store/appStore';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    InterTight_400Regular,
    InterTight_500Medium,
    InterTight_600SemiBold,
    InterTight_700Bold,
    BigShouldersDisplay_900Black,
  });
  const { hydrated } = useAppStore();
  const { colors, fonts, isDark } = useTheme();
  const segments = useSegments();

  const [splashKey, setSplashKey] = useState(0);
  const [showSplash, setShowSplash] = useState(true);
  const [splashDone, setSplashDone] = useState(false);
  const appStateRef = useRef(AppState.currentState);
  const routedToLoginOnLaunchRef = useRef(false);

  useEffect(() => {
    hydrate();
  }, []);

  // Auto-logout on app close/background; replay splash when returning to active
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (nextState) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextState;

      if (prevState === 'active' && (nextState === 'background' || nextState === 'inactive')) {
        routedToLoginOnLaunchRef.current = false;
        await logoutOnAppClose();
      } else if (prevState !== 'active' && nextState === 'active') {
        setSplashDone(false);
        setShowSplash(true);
        setSplashKey((k) => k + 1);
      }
    });
    return () => sub.remove();
  }, []);

  // Ensure every app open goes Splash -> Login screen first (never directly to Home)
  useEffect(() => {
    if (!fontsLoaded || !hydrated || !splashDone) return;
    if (!AUTH_ENABLED) return; // login flow hidden: go straight to Home
    if (routedToLoginOnLaunchRef.current) return;

    routedToLoginOnLaunchRef.current = true;
    const onLogin = segments[0] === 'login';
    if (!onLogin) {
      router.replace('/login');
    }
  }, [fontsLoaded, hydrated, splashDone, segments]);

  const handleSplashFinish = useCallback(() => {
    setSplashDone(true);
    setShowSplash(false);
  }, []);

  if (!fontsLoaded || !hydrated) {
    return <View style={{ flex: 1, backgroundColor: brand.deep }} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerTintColor: colors.text,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { fontFamily: fonts.bold, fontSize: 17 },
          headerTransparent: false,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
          animationDuration: 280,
          gestureEnabled: true,
        }}
      >
        <Stack.Screen
          name="login"
          options={{
            title: '',
            headerShown: false,
            presentation: 'card',
            animation: 'fade',
            animationDuration: 260,
          }}
        />
        <Stack.Screen
          name="(drawer)"
          options={{ headerShown: false, animation: 'fade', animationDuration: 240 }}
        />
        <Stack.Screen
          name="magazines"
          options={{ title: 'Magazines', animation: 'slide_from_right', animationDuration: 280 }}
        />
        <Stack.Screen
          name="board"
          options={{ title: 'Editorial board', animation: 'slide_from_right', animationDuration: 280 }}
        />
        <Stack.Screen
          name="profile"
          options={{ title: 'Your profile', animation: 'slide_from_right', animationDuration: 280 }}
        />
        <Stack.Screen
          name="read/[id]"
          options={{ title: '', animation: 'slide_from_right', animationDuration: 280 }}
        />
      </Stack>
      {AUTH_ENABLED && <BiometricLockGate />}
      <UpdateGate />
      {showSplash && (
        <SplashOverlay key={splashKey} duration={1200} onFinish={handleSplashFinish} />
      )}
    </GestureHandlerRootView>
  );
}