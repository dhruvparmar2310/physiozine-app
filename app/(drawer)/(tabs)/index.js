import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useNavigation } from 'expo-router';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Avatar from '../../../components/Avatar';
import BookmarkButton from '../../../components/BookmarkButton';
import { openContent } from '../../../components/ContentRow';
import SectionHeader from '../../../components/SectionHeader';
import Glass from '../../../components/Glass';
import { brand, display, DOCK_SPACE, glow, gradients } from '../../../constants/theme';
import { announcements, highlights, institutions, journals, links, SITE, stats } from '../../../data/site';
import { tap } from '../../../hooks/useHaptics';
import { useProfile } from '../../../hooks/useProfile';
import { useTheme } from '../../../hooks/useTheme';
import { boardMembers, findMany, magazines, webinars } from '../../../services/contentService';
import { useAppStore } from '../../../store/appStore';

const [latest, ...pastIssues] = magazines;

const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? 'Burning the midnight oil' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

const openUrl = (url) => Linking.openURL(url).catch(() => Alert.alert('Could not open link'));

export default function HomeScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { colors, fonts, radius, shadow, isDark } = useTheme();
  const { name, avatar, initials, isMember } = useProfile();
  const { recents } = useAppStore();
  const recentItems = findMany(recents).slice(0, 8);

  // Magazines, webinars, board and journals already have their own sections below.
  const quick = [
    { id: 'saved', icon: 'bookmark', label: 'Saved', onPress: () => router.navigate('/saved') },
    { id: 'conf', icon: 'mic', label: 'Conferences', onPress: () => openUrl(links.conferences) },
    { id: 'sub', icon: 'notifications', label: 'Subscribe', onPress: () => openUrl(links.subscribe) },
  ];


  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* aurora mesh glow behind the header */}
      <LinearGradient pointerEvents="none" colors={[colors.meshTop, colors.meshBottom]} style={styles.mesh} />
      {/* <View pointerEvents="none" style={[styles.orbA, { backgroundColor: isDark ? 'rgba(110,231,255,0.10)' : 'rgba(110,231,255,0.28)' }]} /> */}
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: DOCK_SPACE + insets.bottom, paddingTop: insets.top + 12 }}>
      {/* HEADER */}
      <Animated.View entering={FadeInDown.duration(450)} style={styles.topRow}>
        {isMember ? (
          <Pressable onPress={() => { tap(); router.push('/profile'); }} accessibilityLabel="Your profile">
            <LinearGradient colors={gradients.aurora} style={styles.avRing}>
              <View style={{ borderRadius: 25, borderWidth: 2, borderColor: colors.background, overflow: 'hidden' }}>
                <Avatar uri={avatar} initials={initials} size={46} />
              </View>
            </LinearGradient>
          </Pressable>
        ) : (
          <LinearGradient colors={gradients.aurora} style={styles.brandMark}>
            {/* <Ionicons name="medical" size={22} color="#fff" /> */}
            <Image
              source={require('../../../assets/favicon.jpeg')}
              style={{ width: 50, height: 50 }}
              contentFit="cover"
            />
          </LinearGradient>
        )}
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.muted }}>{greeting()}</Text>
          <Text style={{ ...display(26), color: colors.text }} numberOfLines={1}>
            {isMember ? (name ? name.split(' ')[0] : 'Member') : 'PhysioZine'}
          </Text>
        </View>
        <Pressable onPress={() => { tap(); navigation.dispatch({ type: 'OPEN_DRAWER' }); }} accessibilityLabel="Menu">
          <Glass style={styles.glassBtn} intensity={40}>
            <Ionicons name="menu" size={20} color={colors.text} />
          </Glass>
        </Pressable>
      </Animated.View>

      <Animated.Text entering={FadeInDown.delay(60).duration(450)} style={[styles.bigTitle, { color: colors.text }]}>
        Explore{'\n'}Physiozine
      </Animated.Text>

      <Animated.View entering={FadeInDown.delay(120).duration(450)} style={{ paddingHorizontal: 20 }}>
        <Pressable onPress={() => router.navigate('/explore')} accessibilityRole="search">
          <Glass style={styles.search} intensity={40}>
            <Ionicons name="search" size={17} color={colors.muted} />
            <Text style={{ fontFamily: fonts.medium, fontSize: 13.5, color: colors.muted }}>Search issues, webinars, experts</Text>
          </Glass>
        </Pressable>
      </Animated.View>

      {/* Featured latest issue card */}
      <Animated.View entering={FadeInDown.delay(200).duration(550)} style={[styles.featuredWrap, glow]}>
        <Pressable onPress={() => { tap(); openContent(latest); }}>
          <LinearGradient colors={gradients.featured} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.featured}>
            <View style={styles.orbB} pointerEvents="none" />
            <View style={styles.coverShadow}>
              <Image source={latest.image} style={styles.featuredCover} contentFit="cover" transition={300} />
            </View>
            <View style={{ flex: 1, gap: 8 }}>
              <View style={styles.liveChip}>
                <View style={styles.dot} />
                <Text style={[styles.liveText, { fontFamily: fonts.bold }]}>New · Open access</Text>
              </View>
              <Text style={styles.featuredTitle} numberOfLines={3}>{latest.title}</Text>
              <Text style={[styles.featuredMeta, { fontFamily: fonts.medium }]}>Peer-reviewed · DOI indexed</Text>
              <View style={styles.featuredActions}>
                <View style={styles.readBtn}>
                  <Text style={[styles.readText, { fontFamily: fonts.bold }]}>Read now</Text>
                  <Ionicons name="arrow-forward" size={14} color={brand.primaryDark} />
                </View>
                <BookmarkButton id={latest.id} onDark size={24} />
              </View>
            </View>
          </LinearGradient>
        </Pressable>
      </Animated.View>

      {/* STATS */}
      <Animated.View entering={FadeInDown.delay(280).duration(500)} style={styles.stats}>
        {stats.map((s) => (
          <View key={s.id} style={[styles.stat, shadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={{ ...display(34), color: colors.accent }}>{s.value}</Text>
            <Text style={{ fontFamily: fonts.medium, fontSize: 10.5, color: colors.muted, marginTop: 2 }}>{s.label}</Text>
          </View>
        ))}
      </Animated.View>

      {/* QUICK ACTIONS */}
      <SectionHeader title="Quick access" />
      <View style={styles.grid}>
        {quick.map((q, i) => (
          <Animated.View key={q.id} entering={FadeInDown.delay(360 + i * 40).duration(400)} style={styles.gridItem}>
            <Pressable onPress={() => { tap(); q.onPress(); }} style={({ pressed }) => [{ alignItems: 'center', opacity: pressed ? 0.7 : 1 }]}>
              <View style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }]}>
                <Ionicons name={q.icon} size={24} color={colors.primary} />
              </View>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 11, color: colors.textSoft, marginTop: 7 }} numberOfLines={1}>{q.label}</Text>
            </Pressable>
          </Animated.View>
        ))}
      </View>

      {/* CONTINUE */}
      {recentItems.length > 0 && (
        <>
          <SectionHeader eyebrow="Pick up where you left" title="Continue reading" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
            {recentItems.map((item) => (
              <Pressable key={item.id} onPress={() => openContent(item)} style={[styles.recent, shadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Image source={item.image} style={styles.recentImg} contentFit="cover" />
                <Text style={{ flex: 1, fontFamily: fonts.semibold, fontSize: 12, color: colors.text }} numberOfLines={3}>{item.title}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </>
      )}

      {/* ARCHIVE */}
      <SectionHeader eyebrow="Digital library" title="From the archive" onPress={() => router.push('/magazines')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
        {pastIssues.slice(0, 8).map((item, i) => (
          <Animated.View key={item.id} entering={FadeInRight.delay(i * 60).duration(400)} style={{ width: 138 }}>
            <Pressable onPress={() => { tap(); openContent(item); }}>
              <View style={[shadow, { borderRadius: radius.md }]}>
                <Image source={item.image} style={[styles.cover, { borderRadius: radius.md, backgroundColor: colors.placeholder }]} contentFit="cover" transition={250} />
              </View>
              <View style={styles.coverMeta}>
                <Text style={{ flex: 1, fontFamily: fonts.semibold, fontSize: 12.5, color: colors.text }} numberOfLines={1}>{item.title}</Text>
                <BookmarkButton id={item.id} size={18} />
              </View>
            </Pressable>
          </Animated.View>
        ))}
      </ScrollView>

      {/* WEBINARS */}
      <SectionHeader eyebrow="CPE / CME" title="Webinars" onPress={() => router.navigate({ pathname: '/explore', params: { category: 'Webinars' } })} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf} snapToInterval={296} decelerationRate="fast">
        {webinars.slice(0, 8).map((item) => (
          <Pressable key={item.id} onPress={() => { tap(); openContent(item); }} style={[styles.webinar, shadow]}>
            <Image source={item.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
            <LinearGradient colors={['transparent', 'rgba(1,42,69,0.92)']} style={StyleSheet.absoluteFill} />
            <View style={styles.playBig}><Ionicons name="play" size={20} color="#fff" /></View>
            <View style={styles.webinarText}>
              <Text style={{ fontFamily: fonts.bold, fontSize: 14, lineHeight: 19, color: '#fff' }} numberOfLines={2}>{item.title}</Text>
              <Text style={{ fontFamily: fonts.medium, fontSize: 11, color: brand.primaryLight, marginTop: 3 }}>Watch on YouTube</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>

      {/* JOURNALS */}
      <SectionHeader eyebrow="Academic publishing" title="International journals" />
      <View style={{ paddingHorizontal: 24, gap: 12, marginTop: 10 }}>
        {journals.map((j) => (
          <Pressable key={j.id} onPress={() => { tap(); openUrl(j.url); }}
            style={({ pressed }) => [styles.journal, shadow, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}>
            <LinearGradient colors={gradients.aurora} style={styles.journalIcon}>
              <Ionicons name={j.icon} size={22} color="#fff" />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={{ ...display(22), color: colors.text }}>{j.short}</Text>
              <Text style={{ fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted }} numberOfLines={2}>{j.name}</Text>
            </View>
            <Ionicons name="arrow-up-outline" size={18} color={colors.primary} style={{ transform: [{ rotate: '45deg' }] }} />
          </Pressable>
        ))}
      </View>

      {/* ANNOUNCEMENTS */}
      <SectionHeader eyebrow="Competitions & honours" title="Announcements" />
      <View style={{ paddingHorizontal: 24, gap: 12, marginTop: 10 }}>
        {announcements.map((a) => (
          <Pressable key={a.id} onPress={() => openUrl(SITE)}
            style={[styles.announce, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: fonts.bold, fontSize: 10.5, letterSpacing: 1.4, color: colors.muted }}>{a.ref}</Text>
              <View style={[styles.status, { backgroundColor: a.live ? colors.primary : colors.chip }]}>
                <Text style={{ fontFamily: fonts.bold, fontSize: 10.5, color: a.live ? '#fff' : colors.primary }}>{a.status}</Text>
              </View>
            </View>
            <Text style={{ fontFamily: fonts.bold, fontSize: 14.5, lineHeight: 20, color: colors.text, marginTop: 8 }}>{a.title}</Text>
            <Text style={{ fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted, marginTop: 3 }}>{a.detail}</Text>
          </Pressable>
        ))}
      </View>

      {/* BOARD */}
      {/* <SectionHeader eyebrow="The people behind it" title="Editorial board" onPress={() => router.push('/board')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
        {boardMembers.slice(0, 10).map((m) => (
          <Pressable key={m.id} style={{ width: 92, alignItems: 'center' }} onPress={() => router.push('/board')}>
            <LinearGradient colors={gradients.aurora} style={styles.ring}>
              <Image source={m.image} style={[styles.avatar, { borderColor: colors.background, backgroundColor: colors.placeholder }]} contentFit="cover" transition={250} />
            </LinearGradient>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 11.5, color: colors.text, textAlign: 'center', marginTop: 8 }} numberOfLines={2}>{m.title}</Text>
          </Pressable>
        ))}
      </ScrollView> */}

      {/* WHY */}
      {/* <View style={styles.why}>
        {highlights.map((h) => (
          <View key={h.id} style={[styles.whyItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name={h.icon} size={22} color={colors.primary} />
            <Text style={{ fontFamily: fonts.bold, fontSize: 12, color: colors.text, marginTop: 8 }}>{h.title}</Text>
            <Text style={{ fontFamily: fonts.regular, fontSize: 10.5, lineHeight: 15, color: colors.muted, marginTop: 2 }}>{h.text}</Text>
          </View>
        ))}
      </View> */}

      {/* PARTNERS */}
      <SectionHeader eyebrow="Academic network" title="Trusted by leading institutes" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.shelf, { gap: 10 }]}>
        {institutions.map((n) => (
          <View key={n} style={[styles.inst, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="school-outline" size={15} color={colors.primary} />
            <Text style={{ fontFamily: fonts.semibold, fontSize: 12, color: colors.textSoft }}>{n}</Text>
          </View>
        ))}
      </ScrollView>

      {/* CTA */}
      <Pressable onPress={() => { tap(); openUrl(links.subscribe); }} style={{ marginHorizontal: 24, marginTop: 32 }}>
        <LinearGradient colors={gradients.night} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.cta}>
          <View style={styles.orbB} pointerEvents="none" />
          <Text style={{ ...display(32), color: '#fff' }}>Never miss an edition.</Text>
          <Text style={{ fontFamily: fonts.medium, fontSize: 13, lineHeight: 19, color: brand.primaryLight, marginTop: 6 }}>
            Subscribe for new issues, webinars and research from India's fastest growing physiotherapy network.
          </Text>
          <View style={[styles.readBtn, { marginTop: 16, alignSelf: 'flex-start' }]}>
            <Text style={[styles.readText, { fontFamily: fonts.bold }]}>Subscribe free</Text>
            <Ionicons name="arrow-forward" size={14} color={brand.primaryDark} />
          </View>
        </LinearGradient>
      </Pressable>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mesh: { position: 'absolute', top: 0, left: 0, right: 0, height: 460 },
  orbA: { position: 'absolute', top: -60, left: -70, width: 220, height: 220, borderRadius: 110 },
  orbB: { position: 'absolute', bottom: -80, right: -50, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(110,231,255,0.20)' },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20 },
  avRing: { padding: 2.5, borderRadius: 28 },
  brandMark: { width: 50, height: 50, borderRadius: 18, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  glassBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  bigTitle: { ...display(60), paddingHorizontal: 20, marginTop: 18, marginBottom: 14 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 46, paddingHorizontal: 16, borderRadius: 16 },
  featuredWrap: { marginHorizontal: 20, marginTop: 16, borderRadius: 26 },
  featured: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, borderRadius: 26, overflow: 'hidden' },
  coverShadow: { boxShadow: '0px 12px 24px rgba(0,0,0,0.4)', borderRadius: 10 },
  featuredCover: { width: 100, aspectRatio: 0.707, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.2)' },
  liveChip: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.2)' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  liveText: { fontSize: 10, color: '#fff' },
  featuredTitle: { ...display(30), color: '#fff' },
  featuredMeta: { fontSize: 11, color: '#fff', opacity: 0.85 },
  featuredActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  readBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10 },
  readText: { color: brand.primaryDark, fontSize: 13 },
  stats: { flexDirection: 'row', gap: 10, marginHorizontal: 20, marginTop: 14 },
  stat: { flex: 1, padding: 14, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, marginTop: 8, rowGap: 16 },
  gridItem: { width: '33.33%', alignItems: 'center' },
  tile: { width: 62, height: 62, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth },
  shelf: { gap: 16, paddingHorizontal: 24, paddingVertical: 14 },
  recent: { width: 230, flexDirection: 'row', gap: 12, padding: 10, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
  recentImg: { width: 48, height: 64, borderRadius: 8 },
  cover: { width: '100%', aspectRatio: 0.707 },
  coverMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10 },
  webinar: { width: 280, aspectRatio: 1.6, borderRadius: 24, overflow: 'hidden', backgroundColor: brand.deep },
  playBig: { position: 'absolute', top: 14, right: 14, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,157,254,0.85)' },
  webinarText: { position: 'absolute', left: 16, right: 16, bottom: 14 },
  journal: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 22, borderWidth: StyleSheet.hairlineWidth },
  journalIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  announce: { padding: 16, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth },
  status: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  ring: { width: 82, height: 82, borderRadius: 41, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 74, height: 74, borderRadius: 37, borderWidth: 3 },
  why: { flexDirection: 'row', gap: 10, paddingHorizontal: 24, marginTop: 28 },
  whyItem: { flex: 1, padding: 14, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth },
  inst: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth },
  cta: { padding: 24, borderRadius: 28, overflow: 'hidden' },
});
