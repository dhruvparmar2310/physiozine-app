import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Alert, Linking, Pressable, ScrollView, Share, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Mesh from '../../../components/Mesh';
import Avatar from '../../../components/Avatar';
import { DOCK_SPACE, display } from '../../../constants/theme';
import { links, SITE, socials } from '../../../data/site';
import { success, tap } from '../../../hooks/useHaptics';
import { useProfile } from '../../../hooks/useProfile';
import { useTheme } from '../../../hooks/useTheme';
import { AUTH_ENABLED } from '../../../constants/features';
import { authenticateBiometric, canUseBiometrics, logOut, resetPassword } from '../../../services/authService';
import { setAppUnlocked, setState, useAppStore } from '../../../store/appStore';

const THEMES = [
  { id: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { id: 'light', label: 'Light', icon: 'sunny-outline' },
  { id: 'dark', label: 'Dark', icon: 'moon-outline' },
];
const SIZES = [
  { id: 'small', label: 'A', size: 13 },
  { id: 'medium', label: 'A', size: 17 },
  { id: 'large', label: 'A', size: 22 },
];

const open = (url) => Linking.openURL(url).catch(() => Alert.alert('Could not open link'));

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { colors, fonts, mode, setMode, shadow } = useTheme();
  const { readerSize, haptics, biometricEnabled, saved, recents } = useAppStore();
  const { name, email, avatar, initials, isGuest, isMember } = useProfile();

  const Section = ({ title, children }) => (
    <View style={{ marginTop: 26 }}>
      <Text style={[styles.sectionTitle, { color: colors.muted, fontFamily: fonts.bold }]}>{title}</Text>
      <View style={[styles.card, shadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>{children}</View>
    </View>
  );

  const Item = ({ icon, label, value, onPress, right, danger, last }) => (
    <Pressable
      disabled={!onPress}
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.item,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
        pressed && { opacity: 0.6 },
      ]}
    >
      <View style={[styles.itemIcon, { backgroundColor: danger ? 'rgba(214,69,61,0.12)' : colors.chip }]}>
        <Ionicons name={icon} size={18} color={danger ? colors.danger : colors.primary} />
      </View>
      <Text style={{ flex: 1, fontFamily: fonts.semibold, fontSize: 14, color: danger ? colors.danger : colors.text }}>
        {label}
      </Text>
      {value ? <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.muted }}>{value}</Text> : null}
      {right ?? (onPress && !danger ? <Ionicons name="chevron-forward" size={16} color={colors.muted} /> : null)}
    </Pressable>
  );

  const confirm = (title, message, action, label = 'Confirm') =>
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      { text: label, style: 'destructive', onPress: action },
    ]);

  const sendReset = async () => {
    try {
      await resetPassword(email);
      success();
      Alert.alert('Check your inbox', `We sent a password reset link to ${email}.`);
    } catch {
      Alert.alert('Could not send email', 'Please try again in a moment.');
    }
  };

  const handleToggleBiometric = async (nextValue) => {
    if (!nextValue) {
      tap();
      setState({ biometricEnabled: false });
      setAppUnlocked(true);
      return;
    }

    const supported = await canUseBiometrics();
    if (!supported) {
      Alert.alert('Biometrics unavailable', 'No enrolled fingerprint or biometric sensor was found on this device.');
      return;
    }

    const authResult = await authenticateBiometric('Enable fingerprint login for PhysioZine');
    if (authResult.success) {
      success();
      setState({ biometricEnabled: true });
      setAppUnlocked(true);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
    <Mesh />
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: insets.top + 14,
        paddingHorizontal: 24,
        paddingBottom: DOCK_SPACE + insets.bottom,
      }}
    >
      <Text style={[styles.title, { color: colors.text, fontFamily: fonts.extrabold }]}>Settings</Text>

      {AUTH_ENABLED && (
      <Pressable
        onPress={() => router.push(isMember ? '/profile' : '/login')}
        style={[styles.profile, shadow, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        {isMember ? (
          <Avatar uri={avatar} initials={initials} size={64} />
        ) : (
          <View style={[styles.guestAvatar, { backgroundColor: colors.chip }]}>
            <Ionicons name="person-outline" size={28} color={colors.primary} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: fonts.extrabold, textTransform: 'uppercase', fontSize: 23, color: colors.text }} numberOfLines={1}>
            {isMember ? name : 'Guest mode'}
          </Text>
          <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 2 }} numberOfLines={1}>
            {isMember ? email : 'Sign in to unlock member features'}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </Pressable>
      )}

      <Section title="APPEARANCE">
        <View style={[styles.seg, { backgroundColor: colors.surfaceAlt }]}>
          {THEMES.map((t) => {
            const on = mode === t.id;
            return (
              <Pressable key={t.id} onPress={() => { tap(); setMode(t.id); }}
                style={[styles.segItem, on && { backgroundColor: colors.surface, boxShadow: '0px 2px 8px rgba(0,88,143,0.18)' }]}>
                <Ionicons name={t.icon} size={15} color={on ? colors.primary : colors.muted} />
                <Text style={{ fontFamily: fonts.semibold, fontSize: 12.5, color: on ? colors.text : colors.textSoft }}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Section title="READING & FEEL">
        <Item
          icon="text"
          label="Reader text size"
          last={false}
          right={
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {SIZES.map((s) => {
                const on = readerSize === s.id;
                return (
                  <Pressable
                    key={s.id}
                    onPress={() => {
                      tap();
                      setState({ readerSize: s.id });
                    }}
                    style={[styles.sizeBtn, { backgroundColor: on ? colors.primary : colors.chip }]}
                  >
                    <Text style={{ fontFamily: fonts.bold, fontSize: s.size, color: on ? '#fff' : colors.primary }}>{s.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          }
        />
        <Item
          icon="phone-portrait-outline"
          label="Haptic feedback"
          last
          right={
            <Switch
              value={haptics}
              onValueChange={(v) => setState({ haptics: v })}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor="#fff"
            />
          }
        />
      </Section>

      {AUTH_ENABLED && (
      <Section title="SECURITY & BIOMETRICS">
        <Item
          icon="finger-print-outline"
          label="Fingerprint login on reopen"
          value={biometricEnabled ? 'On' : 'Off'}
          last
          right={
            <Switch
              value={biometricEnabled}
              onValueChange={handleToggleBiometric}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor="#fff"
            />
          }
        />
      </Section>
      )}

      <Section title="YOUR LIBRARY">
        <Item icon="bookmark-outline" label="Saved items" value={`${saved.length}`} onPress={() => router.navigate('/saved')} />
        <Item
          icon="time-outline"
          label="Clear reading history"
          value={`${recents.length}`}
          last
          onPress={() => confirm('Clear history?', 'This removes your "Continue reading" shelf.', () => setState({ recents: [] }), 'Clear')}
        />
      </Section>

      {AUTH_ENABLED && (
      <Section title="ACCOUNT">
        {isGuest ? (
          <Item icon="log-in-outline" label="Sign in or create account" onPress={() => router.push('/login')} last />
        ) : (
          <>
            <Item icon="person-outline" label="Edit profile" onPress={() => router.push('/profile')} />
            <Item
              icon="key-outline"
              label="Reset password"
              onPress={() => confirm('Reset password?', `We will email a reset link to ${email}.`, sendReset, 'Send link')}
            />
            <Item
              icon="log-out-outline"
              label="Log out"
              danger
              last
              onPress={() =>
                confirm(
                  'Log out?',
                  'This logs you out and returns to the login screen.',
                  async () => {
                    await logOut();
                    router.replace('/login');
                  },
                  'Log out'
                )
              }
            />
          </>
        )}
      </Section>
      )}

      <Section title="SUPPORT & COMMUNITY">
        <Item icon="star-outline" label="Rate us on Google" onPress={() => open(links.review)} />
        <Item
          icon="share-social-outline"
          label="Share PhysioZine"
          onPress={() => Share.share({ message: `Read PhysioZine - India's peer-reviewed physiotherapy magazine.\n${SITE}` })}
        />
        <Item icon="mail-outline" label="Email us" value="info.physiozine@gmail.com" onPress={() => open(links.email)} />
        <Item icon="call-outline" label="Call us" value="+91 79843 77793" onPress={() => open(links.phone)} />
        <Item icon="heart-outline" label="Support PhysioZine" onPress={() => open(links.support)} last />
        <View style={[styles.socials, { borderColor: colors.border }]}>
          {socials.map((s) => (
            <Pressable key={s.id} onPress={() => open(s.url)} style={[styles.social, { backgroundColor: colors.chip }]} accessibilityLabel={s.id}>
              <Ionicons name={s.icon} size={20} color={colors.primary} />
            </Pressable>
          ))}
        </View>
      </Section>

      <Section title="ABOUT">
        <Item icon="information-circle-outline" label="About PhysioZine" onPress={() => open(links.about)} />
        <Item icon="shield-checkmark-outline" label="Privacy policy" onPress={() => open(links.privacy)} />
        <Item icon="document-text-outline" label="Terms and conditions" onPress={() => open(links.terms)} />
        <Item icon="phone-portrait-outline" label="App version" value={Constants.expoConfig?.version ?? '1.0.0'} last />
      </Section>

      <Text style={{ textAlign: 'center', fontFamily: fonts.medium, fontSize: 11, color: colors.muted, marginTop: 24 }}>
        © 2026 PhysioZine · Made with care in Ahmedabad, India
      </Text>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { ...display(44), marginBottom: 18 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 24, borderWidth: StyleSheet.hairlineWidth },
  guestAvatar: { width: 64, height: 64, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 10.5, letterSpacing: 1.2, marginBottom: 8, marginLeft: 6 },
  card: { borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, minHeight: 56 },
  itemIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  seg: { flexDirection: 'row', margin: 8, padding: 3, borderRadius: 14, gap: 2 },
  segItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 9, borderRadius: 11 },
  themes: { flexDirection: 'row', gap: 10, padding: 12 },
  theme: { flex: 1, alignItems: 'center', paddingVertical: 16, borderRadius: 18, borderWidth: 1.5 },
  tick: { position: 'absolute', top: 6, right: 6 },
  sizeBtn: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  socials: { flexDirection: 'row', justifyContent: 'center', gap: 14, padding: 14, borderTopWidth: StyleSheet.hairlineWidth },
  social: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});