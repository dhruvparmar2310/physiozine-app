import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Mesh from '../components/Mesh';
import { brand, display, glow, gradients } from '../constants/theme';
import { success, tap } from '../hooks/useHaptics';
import { useTheme } from '../hooks/useTheme';
import {
  resetPassword,
  signIn,
  signInGuest,
  signInWithBiometrics,
  signUp,
} from '../services/authService';
import { auth } from '../services/firebase';
import { setAppUnlocked, useAppStore } from '../store/appStore';

const messages = {
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/email-already-in-use': 'This email already has an account. Sign in instead.',
  'auth/weak-password': 'Use at least 6 characters.',
  'auth/missing-password': 'Enter your password.',
  'auth/missing-email': 'Enter your email address.',
};

function Field({ icon, right, ...props }) {
  const { colors, fonts } = useTheme();
  return (
    <View style={[styles.field, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Ionicons name={icon} size={18} color={colors.primary} />
      <TextInput
        {...props}
        placeholderTextColor={colors.muted}
        selectionColor={colors.primary}
        autoCapitalize="none"
        style={{ flex: 1, color: colors.text, fontFamily: fonts.medium, fontSize: 15, height: '100%' }}
      />
      {right}
    </View>
  );
}

export default function LoginScreen() {
  const { colors, fonts } = useTheme();
  const insets = useSafeAreaInsets();
  const { lastBiometricEmail } = useAppStore();

  const [isNew, setIsNew] = useState(false);
  const [email, setEmail] = useState(lastBiometricEmail || '');
  const [password, setPassword] = useState('');
  const [hidden, setHidden] = useState(true);
  const [busy, setBusy] = useState(false);
  const [bioBusy, setBioBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [good, setGood] = useState(false);

  async function run(action, onDone) {
    if (!auth) return setNotice('Sign-in is not set up yet. Add your Firebase config.');
    setBusy(true);
    setNotice('');
    setGood(false);
    try {
      await action();
      onDone();
    } catch (error) {
      setNotice(messages[error.code] ?? 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  const submit = () =>
    run(
      async () => {
        await (isNew ? signUp : signIn)(email.trim(), password);
        setAppUnlocked(true);
      },
      () => {
        success();
        router.replace('/(drawer)/(tabs)');
      }
    );

  const reset = () =>
    run(
      () => resetPassword(email.trim()),
      () => {
        setGood(true);
        setNotice('Check your email for a reset link.');
      }
    );

  const handleBiometricLogin = async () => {
    if (busy || bioBusy) return;
    setBioBusy(true);
    setNotice('');
    setGood(false);
    try {
      const res = await signInWithBiometrics(email.trim() || lastBiometricEmail);
      if (res.ok) {
        success();
        router.replace('/(drawer)/(tabs)');
      } else {
        tap();
        setNotice(res.message || 'Could not sign in with fingerprint.');
      }
    } catch (error) {
      tap();
      setNotice(messages[error?.code] ?? 'Biometric sign-in failed. Sign in with password.');
    } finally {
      setBioBusy(false);
    }
  };

  const continueGuest = async () => {
    setBusy(true);
    setNotice('');
    await signInGuest();
    setBusy(false);
    router.replace('/(drawer)/(tabs)');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior="padding">
      <Mesh />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.header, { paddingTop: insets.top + 48 }]}>
          <LinearGradient colors={gradients.aurora} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.logo, glow]}>
            <Ionicons name="medical" size={32} color="#fff" />
          </LinearGradient>
          <Text style={{ ...display(46), color: colors.text, marginTop: 20, textAlign: 'center' }}>
            {isNew ? 'Join PhysioZine' : 'Welcome back'}
          </Text>
          <Text style={{ fontFamily: fonts.medium, fontSize: 13, lineHeight: 19, color: colors.muted, marginTop: 6, textAlign: 'center' }}>
            {isNew
              ? 'Create an account to unlock member & journal tools.'
              : 'Sign in to unlock member features'}
          </Text>
        </View>

        <View style={styles.form}>
          <Field
            icon="mail-outline"
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />
          <Field
            icon="lock-closed-outline"
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={hidden}
            right={
              <Pressable
                onPress={() => setHidden(!hidden)}
                hitSlop={10}
                accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
              >
                <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={19} color={colors.muted} />
              </Pressable>
            }
          />

          {!!notice && (
            <Text style={{ color: good ? colors.success : colors.danger, fontFamily: fonts.medium, fontSize: 13 }}>
              {notice}
            </Text>
          )}

          {!isNew && (
            <Pressable onPress={reset} style={{ alignSelf: 'flex-end' }}>
              <Text style={{ color: colors.primary, fontFamily: fonts.semibold, fontSize: 13 }}>Forgot password?</Text>
            </Pressable>
          )}

          <Pressable onPress={submit} disabled={busy || bioBusy} style={{ marginTop: 6 }}>
            <LinearGradient
              colors={gradients.aurora}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.button, glow]}
            >
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={{ color: '#fff', fontFamily: fonts.bold, fontSize: 15.5 }}>
                  {isNew ? 'Create account' : 'Sign in'}
                </Text>
              )}
            </LinearGradient>
          </Pressable>

          {!isNew && (
            <Pressable
              onPress={handleBiometricLogin}
              disabled={busy || bioBusy}
              style={[styles.bioButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              {bioBusy ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <>
                  <Ionicons name="finger-print" size={21} color={colors.primary} />
                  <Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 14.5 }}>
                    Use fingerprint
                  </Text>
                </>
              )}
            </Pressable>
          )}


          <Pressable
            onPress={() => {
              setIsNew(!isNew);
              setNotice('');
            }}
            style={styles.link}
          >
            <Text style={{ color: colors.textSoft, fontFamily: fonts.medium, fontSize: 13 }}>
              {isNew ? 'Already have an account? ' : 'New here? '}
              <Text style={{ color: colors.primary, fontFamily: fonts.bold }}>
                {isNew ? 'Sign in' : 'Create an account'}
              </Text>
            </Text>
          </Pressable>

          <Pressable onPress={continueGuest} disabled={busy || bioBusy} style={styles.link}>
            <Text style={{ color: colors.muted, fontFamily: fonts.semibold, fontSize: 13 }}>
              Continue as guest (limited features)
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 28, paddingBottom: 28, alignItems: 'center' },
  logo: { width: 68, height: 68, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  form: { padding: 24, gap: 14 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 56,
    paddingHorizontal: 18,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  button: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  bioButton: {
    height: 54,
    borderRadius: 27,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1,
  },
  link: { alignItems: 'center', paddingVertical: 6 },
});