import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { brand, fonts } from '../constants/theme';
import { journals, links, socials } from '../data/site';
import { tap } from '../hooks/useHaptics';
import { useProfile } from '../hooks/useProfile';
import { useTheme } from '../hooks/useTheme';
import { logOut } from '../services/authService';
import Avatar from './Avatar';

const soft = 'rgba(255,255,255,0.08)';

function Row({ icon, label, onPress, trailing = 'chevron-forward', danger }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: soft }]}
    >
      <View style={[styles.rowIcon, danger && { backgroundColor: 'rgba(255,107,98,0.16)' }]}>
        <Ionicons name={icon} size={18} color={danger ? '#FF8A82' : brand.accent} />
      </View>
      <Text style={[styles.rowLabel, danger && { color: '#FF8A82' }]}>{label}</Text>
      {trailing && <Ionicons name={trailing} size={15} color="rgba(255,255,255,0.35)" />}
    </Pressable>
  );
}

const Group = ({ title }) => <Text style={styles.group}>{title}</Text>;

const MODES = [
  { id: 'system', icon: 'phone-portrait-outline', label: 'Auto' },
  { id: 'light', icon: 'sunny-outline', label: 'Light' },
  { id: 'dark', icon: 'moon-outline', label: 'Dark' },
];

export default function Sidebar({ navigation }) {
  const { name, email, avatar, initials, isGuest, isMember } = useProfile();
  const { mode, setMode } = useTheme();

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
    <LinearGradient colors={['#021B2E', brand.deep, '#00406B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
      <View style={styles.glow} pointerEvents="none" />
      <SafeAreaView style={{ flex: 1 }}>
        {isMember ? (
          <Pressable style={styles.profile} onPress={() => push('/profile')} accessibilityRole="button">
            <Avatar uri={avatar} initials={initials} size={68} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={1}>{name}</Text>
              <Text style={styles.email} numberOfLines={1}>{email}</Text>
              <View style={styles.editChip}>
                <Ionicons name="create-outline" size={12} color={brand.deep} />
                <Text style={styles.editText}>Edit profile</Text>
              </View>
            </View>
          </Pressable>
        ) : (
          <Pressable style={styles.profile} onPress={() => push('/login')} accessibilityRole="button">
            <View style={styles.guestBadge}>
              <Ionicons name="shield-outline" size={28} color={brand.primaryLight} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={1}>Public Guest Mode</Text>
              <Text style={styles.email} numberOfLines={1}>Sign in to unlock member features</Text>
              <View style={styles.editChip}>
                <Ionicons name="log-in-outline" size={12} color={brand.deep} />
                <Text style={styles.editText}>Sign in</Text>
              </View>
            </View>
          </Pressable>
        )}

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

        <View style={styles.footer}>
          <View style={styles.modes}>
            {MODES.map((m) => {
              const on = mode === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => {
                    tap();
                    setMode(m.id);
                  }}
                  style={[styles.mode, on && styles.modeOn]}
                  accessibilityRole="button"
                  accessibilityLabel={`${m.label} theme`}
                >
                  <Ionicons name={m.icon} size={15} color={on ? brand.deep : 'rgba(255,255,255,0.7)'} />
                  <Text style={[styles.modeText, on && { color: brand.deep }]}>{m.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.socials}>
            {socials.map((s) => (
              <Pressable key={s.id} onPress={() => open(s.url)} hitSlop={8} style={styles.social} accessibilityLabel={s.id}>
                <Ionicons name={s.icon} size={18} color="#fff" />
              </Pressable>
            ))}
          </View>
          {isGuest ? (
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
          )}
          <Text style={styles.version}>PhysioZine v{Constants.expoConfig?.version ?? '1.0.0'}</Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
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
  name: { fontFamily: fonts.extrabold, fontSize: 18, color: '#fff' },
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