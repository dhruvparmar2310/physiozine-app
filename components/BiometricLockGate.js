import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import Mesh from './Mesh';
import { brand, glow, display, gradients } from '../constants/theme';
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
      <Mesh height={520} />
      <View style={styles.center}>
        <View style={styles.halo2}>
          <View style={styles.halo1}>
            <LinearGradient colors={gradients.aurora} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.fp, glow]}>
              <Ionicons name="finger-print" size={46} color="#fff" />
            </LinearGradient>
          </View>
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Fingerprint Lock Active</Text>
        <Text style={[styles.sub, { fontFamily: fonts.medium, color: colors.muted }]}>
          Unlock to continue to your PhysioZine, IJOPT & IJMAHP member workspace.
        </Text>

        {!!statusMsg && <Text style={[styles.err, { fontFamily: fonts.semibold, color: colors.danger }]}>{statusMsg}</Text>}

        <Pressable onPress={triggerPrompt} disabled={checking} style={styles.primaryWrap}>
          <LinearGradient colors={gradients.aurora} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.primaryBtn, glow]}>
            {checking ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={[styles.primaryText, { fontFamily: fonts.bold }]}>Unlock with fingerprint</Text>
            )}
          </LinearGradient>
        </Pressable>

        <Pressable onPress={async () => { await logOut(); router.replace('/login'); }} style={styles.secondaryBtn}>
          <Text style={[styles.secondaryText, { fontFamily: fonts.semibold, color: colors.accent }]}>Go to login screen</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 999, justifyContent: 'center', padding: 28 },
  center: { alignItems: 'center' },
  halo2: { width: 170, height: 170, borderRadius: 85, backgroundColor: 'rgba(26,123,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  halo1: { width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(26,123,255,0.14)', alignItems: 'center', justifyContent: 'center' },
  fp: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center' },
  title: { ...display(40), textAlign: 'center', marginTop: 28 },
  sub: { fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 8, marginBottom: 18, maxWidth: 280 },
  err: { fontSize: 13, textAlign: 'center', marginBottom: 12 },
  primaryWrap: { alignSelf: 'stretch', marginTop: 6 },
  primaryBtn: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#fff', fontSize: 15 },
  secondaryBtn: { paddingVertical: 16 },
  secondaryText: { fontSize: 13 },
});
