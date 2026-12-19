import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { brand, glow } from '../constants/theme';
import { success, warning } from '../hooks/useHaptics';
import { useTheme } from '../hooks/useTheme';
import { authenticateBiometric, logOut, useUser } from '../services/authService';
import { setAppUnlocked, useAppStore } from '../store/appStore';

export default function BiometricLockGate() {
  const user = useUser();
  const { hydrated, biometricEnabled, appUnlocked } = useAppStore();
  const { colors, fonts } = useTheme();
  const [checking, setChecking] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const isMember = Boolean(user && !user.isAnonymous);
  const shouldLock = Boolean(hydrated && isMember && biometricEnabled && !appUnlocked);

  const triggerPrompt = useCallback(async () => {
    if (!shouldLock || checking) return;
    setChecking(true);
    setStatusMsg('');
    const res = await authenticateBiometric('Verify your fingerprint to open PhysioZine');
    setChecking(false);
    if (res.success) {
      success();
      setAppUnlocked(true);
    } else if (res.reason === 'unavailable') {
      setAppUnlocked(true);
    } else {
      warning();
      setStatusMsg('Fingerprint verification failed or was cancelled.');
    }
  }, [shouldLock, checking]);

  useEffect(() => {
    if (shouldLock) {
      triggerPrompt();
    }
  }, [shouldLock, triggerPrompt]);

  if (!shouldLock) return null;

  return (
    <View style={[styles.overlay, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[brand.ink, brand.deep, brand.primaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.badge}>
          <Ionicons name="finger-print" size={38} color={brand.primaryLight} />
        </View>
        <Text style={[styles.title, { fontFamily: fonts.extrabold }]}>Fingerprint Lock Active</Text>
        <Text style={[styles.sub, { fontFamily: fonts.medium }]}>
          Confirm your fingerprint to unlock your PhysioZine, IJOPT & IJMAHP member workspace.
        </Text>

        {!!statusMsg && (
          <Text style={[styles.err, { fontFamily: fonts.semibold }]}>{statusMsg}</Text>
        )}

        <Pressable onPress={triggerPrompt} disabled={checking} style={styles.primaryWrap}>
          <LinearGradient
            colors={[brand.primary, brand.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.primaryBtn, glow]}
          >
            {checking ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="finger-print-outline" size={20} color="#fff" />
                <Text style={[styles.primaryText, { fontFamily: fonts.bold }]}>Unlock with Fingerprint</Text>
              </>
            )}
          </LinearGradient>
        </Pressable>

        <Pressable
          onPress={async () => {
            await logOut();
            router.replace('/login');
          }}
          style={styles.secondaryBtn}
        >
          <Text style={[styles.secondaryText, { fontFamily: fonts.semibold }]}>Go to login screen</Text>
        </Pressable>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    borderRadius: 32,
    padding: 28,
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  badge: {
    width: 76,
    height: 76,
    borderRadius: 26,
    backgroundColor: 'rgba(112,241,252,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 22,
    color: '#fff',
    textAlign: 'center',
  },
  sub: {
    fontSize: 13,
    lineHeight: 20,
    color: brand.primaryLight,
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.9,
  },
  err: {
    fontSize: 12.5,
    color: '#FF9B94',
    textAlign: 'center',
    marginTop: 12,
  },
  primaryWrap: {
    width: '100%',
    marginTop: 22,
  },
  primaryBtn: {
    height: 52,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryText: {
    color: '#fff',
    fontSize: 15,
  },
  secondaryBtn: {
    marginTop: 16,
    paddingVertical: 8,
  },
  secondaryText: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
  },
});