import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { brand, fonts } from '../constants/theme';
import Mesh from './Mesh';
import { journals, links, socials } from '../data/site';
import { tap } from '../hooks/useHaptics';
import { useProfile } from '../hooks/useProfile';
import { useTheme } from '../hooks/useTheme';
import { AUTH_ENABLED } from '../constants/features';
import { logOut } from '../services/authService';
import Avatar from './Avatar';

const soft = 'rgba(255,255,255,0.08)';

function Row({ icon, label, onPress, trailing = 'chevron-forward', danger }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.chip }]}
    >
      <View style={[styles.rowIcon, { backgroundColor: danger ? 'rgba(214,69,61,0.14)' : colors.chip }]}>
        <Ionicons name={icon} size={18} color={danger ? colors.danger : colors.accent} />
      </View>
      <Text style={[styles.rowLabel, { color: danger ? colors.danger : colors.text }]}>{label}</Text>
      {trailing && <Ionicons name={trailing} size={15} color={colors.muted} />}
    </Pressable>
  );
}

const Group = ({ title }) => {
  const { colors } = useTheme();
  return <Text style={[styles.group, { color: colors.muted }]}>{title}</Text>;
};

const MODES = [
  { id: 'system', icon: 'phone-portrait-outline', label: 'Auto' },
  { id: 'light', icon: 'sunny-outline', label: 'Light' },
  { id: 'dark', icon: 'moon-outline', label: 'Dark' },
];

export default function Sidebar({ navigation }) {
  const { name, email, avatar, initials, isGuest, isMember } = useProfile();
  const { mode, setMode, colors } = useTheme();

  const close = () => navigation.closeDrawer();
  const go = (path) => {
    close();
    router.navigate(path);
  };
  const push = (path) => {
    close();
    setTimeout(() => {
      router.push(path);
    }, 120);
  };
  const open = (url) => Linking.openURL(url).catch(() => Alert.alert('Could not open link'));

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Mesh height={360} />
      <SafeAreaView style={{ flex: 1 }}>
        {AUTH_ENABLED && (isMember ? (
          <Pressable style={styles.profile} onPress={() => push('/profile')} accessibilityRole="button">
            <Avatar uri={avatar} initials={initials} size={68} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{name}</Text>
              <Text style={[styles.email, { color: colors.muted }]} numberOfLines={1}>{email}</Text>
              <View style={[styles.editChip, { backgroundColor: colors.chip }]}>
                <Ionicons name="create-outline" size={12} color={colors.accent} />
                <Text style={[styles.editText, { color: colors.accent }]}>Edit profile</Text>
              </View>
            </View>
          </Pressable>
        ) : (
          <Pressable style={styles.profile} onPress={() => push('/login')} accessibilityRole="button">
            <View style={[styles.guestBadge, { backgroundColor: colors.chip }]}>
              <Ionicons name="shield-outline" size={28} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>Public Guest Mode</Text>
              <Text style={[styles.email, { color: colors.muted }]} numberOfLines={1}>Sign in to unlock member features</Text>
              <View style={[styles.editChip, { backgroundColor: colors.chip }]}>
                <Ionicons name="log-in-outline" size={12} color={colors.accent} />
                <Text style={[styles.editText, { color: colors.accent }]}>Sign in</Text>
              </View>
            </View>
          </Pressable>
        ))}

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
          <Group title="DISCOVER" />
          <Row icon="home-outline" label="Home" onPress={() => go('/')} />
          <Row icon="compass-outline" label="Explore" onPress={() => go('/explore')} />
          <Row icon="medkit-outline" label="Clinical tools" onPress={() => go('/clinical')} />
          <Row icon="bookmark-outline" label="Saved" onPress={() => go('/saved')} />

          <Group title="LIBRARY" />
          <Row icon="book-outline" label="Magazines" onPress={() => push('/magazines')} />
          <Row
            icon="videocam-outline"
            label="Webinars"
            onPress={() => {
              close();
              router.navigate({ pathname: '/explore', params: { category: 'Webinars' } });
            }}
          />
          <Row icon="people-outline" label="Editorial board" onPress={() => push('/board')} />
          {isMember &&
            journals.map((j) => (
              <Row key={j.id} icon={j.icon} label={`${j.short} journal`} trailing="arrow-up-outline" onPress={() => open(j.url)} />
            ))}

          <Group title="PHYSIOZINE" />
          <Row icon="information-circle-outline" label="About us" trailing="arrow-up-outline" onPress={() => open(links.about)} />
          <Row icon="star-outline" label="Rate us on Google" trailing="arrow-up-outline" onPress={() => open(links.review)} />
          <Row icon="mail-outline" label="Contact us" trailing="arrow-up-outline" onPress={() => open(links.contact)} />
          <Row icon="settings-outline" label="App settings" onPress={() => go('/settings')} />
        </ScrollView>

        <View style={[styles.footer, { borderColor: colors.border }]}>
          <View style={[styles.modes, { backgroundColor: colors.surfaceAlt }]}>
            {MODES.map((m) => {
              const on = mode === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => {
                    tap();
                    setMode(m.id);
                  }}
                  style={[styles.mode, on && { backgroundColor: colors.surface, boxShadow: '0px 2px 8px rgba(0,88,143,0.18)' }]}
                  accessibilityRole="button"
                  accessibilityLabel={`${m.label} theme`}
                >
                  <Ionicons name={m.icon} size={15} color={on ? colors.primary : colors.muted} />
                  <Text style={[styles.modeText, { color: on ? colors.text : colors.textSoft }]}>{m.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.socials}>
            {socials.map((s) => (
              <Pressable key={s.id} onPress={() => open(s.url)} hitSlop={8} style={[styles.social, { backgroundColor: colors.chip }]} accessibilityLabel={s.id}>
                <Ionicons name={s.icon} size={18} color={colors.primary} />
              </Pressable>
            ))}
          </View>
          {AUTH_ENABLED && (isGuest ? (
            <Row icon="log-in-outline" label="Sign in" onPress={() => push('/login')} />
          ) : (
            <Row
              icon="log-out-outline"
              label="Sign out"
              danger
              trailing={null}
              onPress={() =>
                Alert.alert('Sign out?', 'This logs you out and returns to login.', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Sign out',
                    style: 'destructive',
                    onPress: async () => {
                      await logOut();
                      close();
                      router.replace('/login');
                    },
                  },
                ])
              }
            />
          ))}
          <Text style={[styles.version, { color: colors.muted }]}>PhysioZine v{Constants.expoConfig?.version ?? '1.0.0'}</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
    top: -90,
    right: -90,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(0,157,254,0.28)',
  },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },
  guestBadge: {
    width: 68,
    height: 68,
    borderRadius: 24,
    backgroundColor: 'rgba(112,241,252,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontFamily: fonts.extrabold, textTransform: 'uppercase', fontSize: 24, color: '#fff' },
  email: { fontFamily: fonts.regular, fontSize: 12, color: brand.primaryLight, marginTop: 2, opacity: 0.85 },
  editChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    marginTop: 8,
    backgroundColor: brand.primaryLight,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  editText: { fontFamily: fonts.bold, fontSize: 11, color: brand.deep },
  group: { fontFamily: fonts.bold, fontSize: 10.5, letterSpacing: 1.8, color: 'rgba(180,238,243,0.55)', paddingHorizontal: 22, marginTop: 18, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, marginHorizontal: 12, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 16 },
  rowIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: soft, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { flex: 1, fontFamily: fonts.medium, fontSize: 14.5, color: '#fff' },
  footer: { paddingTop: 8, paddingBottom: 6, borderTopWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.12)' },
  modes: { flexDirection: 'row', marginHorizontal: 20, marginVertical: 10, padding: 4, borderRadius: 16, backgroundColor: soft },
  mode: { flex: 1, flexDirection: 'row', gap: 5, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 12 },
  modeOn: { backgroundColor: brand.primaryLight },
  modeText: { fontFamily: fonts.semibold, fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  socials: { flexDirection: 'row', justifyContent: 'center', gap: 14, marginBottom: 6 },
  social: { width: 38, height: 38, borderRadius: 19, backgroundColor: soft, alignItems: 'center', justifyContent: 'center' },
  version: { textAlign: 'center', fontFamily: fonts.regular, fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 6 },
});