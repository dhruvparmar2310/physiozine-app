import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import Mesh from '../components/Mesh';
import Avatar from '../components/Avatar';
import { brand, glow, gradients } from '../constants/theme';
import { success, tap } from '../hooks/useHaptics';
import { useProfile } from '../hooks/useProfile';
import { useTheme } from '../hooks/useTheme';
import { updateName } from '../services/authService';
import { setState } from '../store/appStore';

export default function ProfileScreen() {
  const { colors, fonts, shadow } = useTheme();
  const { name, email, avatar, initials, user, isGuest } = useProfile();
  const [draft, setDraft] = useState(name);
  const [busy, setBusy] = useState(false);

  async function pickPhoto() {
    tap();
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.4, base64: true,
      });
      if (result.canceled || !result.assets?.[0]?.base64) return;
      setState({ avatar: `data:image/jpeg;base64,${result.assets[0].base64}` });
      success();
    } catch {
      Alert.alert('Could not open photos', 'Allow photo access in your phone settings and try again.');
    }
  }

  async function save() {
    setBusy(true);
    const clean = draft.trim();
    setState({ displayName: clean });
    try {
      if (user && clean) await updateName(clean);
    } catch { /* the name is still saved on this device */ }
    setBusy(false);
    success();
    router.back();
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior="padding">
      <Mesh />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.avatarWrap}>
          <LinearGradient colors={gradients.aurora} style={{ padding: 4, borderRadius: 70 }}><View style={{ borderRadius: 66, borderWidth: 3, borderColor: colors.background, overflow: 'hidden' }}><Avatar uri={avatar} initials={initials} size={120} /></View></LinearGradient>
          <Pressable onPress={pickPhoto} style={[styles.camera, glow]} accessibilityLabel="Change photo">
            <LinearGradient colors={gradients.aurora} style={styles.cameraFill}>
              <Ionicons name="camera" size={18} color="#fff" />
            </LinearGradient>
          </Pressable>
        </View>
        <View style={styles.photoActions}>
          <Pressable onPress={pickPhoto}><Text style={{ color: colors.primary, fontFamily: fonts.bold, fontSize: 13 }}>Choose photo</Text></Pressable>
          {!!avatar && (
            <Pressable onPress={() => setState({ avatar: null })}>
              <Text style={{ color: colors.danger, fontFamily: fonts.bold, fontSize: 13 }}>Remove</Text>
            </Pressable>
          )}
        </View>

        <Text style={[styles.label, { color: colors.muted, fontFamily: fonts.bold }]}>DISPLAY NAME</Text>
        <TextInput value={draft} onChangeText={setDraft} placeholder="Your name" placeholderTextColor={colors.muted}
          selectionColor={colors.primary} autoCapitalize="words"
          style={[styles.input, shadow, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text, fontFamily: fonts.semibold }]} />

        <Text style={[styles.label, { color: colors.muted, fontFamily: fonts.bold }]}>EMAIL</Text>
        <View style={[styles.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, justifyContent: 'center' }]}>
          <Text style={{ color: colors.muted, fontFamily: fonts.medium }}>{isGuest ? 'Not signed in' : email}</Text>
        </View>

        {isGuest && (
          <Text style={{ color: colors.muted, fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, marginTop: 14 }}>
            Your photo and name are stored on this device. Sign in to link them with your PhysioZine account.
          </Text>
        )}

        <Pressable onPress={save} disabled={busy} style={{ marginTop: 28 }}>
          <LinearGradient colors={gradients.aurora} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.save, glow]}>
            <Text style={{ color: '#fff', fontFamily: fonts.bold, fontSize: 15 }}>{busy ? 'Saving...' : 'Save changes'}</Text>
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, paddingBottom: 60 },
  avatarWrap: { alignSelf: 'center', marginTop: 8 },
  camera: { position: 'absolute', right: 0, bottom: 2, width: 40, height: 40, borderRadius: 20, overflow: 'hidden', borderWidth: 3, borderColor: 'transparent' },
  cameraFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  photoActions: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 14, marginBottom: 12 },
  label: { fontSize: 11, letterSpacing: 1.6, marginTop: 22, marginBottom: 8, marginLeft: 4 },
  input: { height: 54, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 18, fontSize: 15 },
  save: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
});
