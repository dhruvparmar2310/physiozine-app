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
import { brand, DOCK_SPACE, glow } from '../../../constants/theme';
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

  const quick = [
    { id: 'mag', icon: 'book', label: 'Magazines', onPress: () => router.push('/magazines') },
    { id: 'web', icon: 'videocam', label: 'Webinars', onPress: () => router.navigate({ pathname: '/explore', params: { category: 'Webinars' } }) },
    { id: 'board', icon: 'people', label: 'Board', onPress: () => router.push('/board') },
    { id: 'saved', icon: 'bookmark', label: 'Saved', onPress: () => router.navigate('/saved') },
    { id: 'ijopt', icon: 'flask', label: 'IJOPT', onPress: () => openUrl(journals[0].url) },
    { id: 'ijmahp', icon: 'medkit', label: 'IJMAHP', onPress: () => openUrl(journals[1].url) },
    { id: 'conf', icon: 'mic', label: 'Conferences', onPress: () => openUrl(links.conferences) },
    { id: 'sub', icon: 'notifications', label: 'Subscribe', onPress: () => openUrl(links.subscribe) },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: DOCK_SPACE + insets.bottom }}>
      {/* HERO */}
      <LinearGradient colors={[brand.ink, brand.deep, brand.primaryDark, brand.primary]} locations={[0, 0.35, 0.75, 1]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, { paddingTop: insets.top + 12 }]}>
        <View style={styles.orbA} pointerEvents="none" />
        <View style={styles.orbB} pointerEvents="none" />

        <Animated.View entering={FadeInDown.duration(500)} style={styles.topRow}>
          {isMember ? (
            <>
              <Pressable onPress={() => { tap(); router.push('/profile'); }} accessibilityLabel="Your profile">
                <Avatar uri={avatar} initials={initials} size={50} />
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={[styles.hello, { fontFamily: fonts.medium }]}>{greeting()}</Text>
                <Text style={[styles.heroName, { fontFamily: fonts.extrabold }]} numberOfLines={1}>
                  {name ? name.split(' ')[0] : 'Member'}
                </Text>
              </View>
            </>
          ) : (
            <>
              <View style={styles.brandMark}>
                <Ionicons name="medical" size={24} color={brand.primaryDark} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.hello, { fontFamily: fonts.medium }]}>{greeting()}</Text>
                <Text style={[styles.heroName, { fontFamily: fonts.extrabold }]} numberOfLines={1}>
                  PhysioZine
                </Text>
              </View>
            </>
          )}
          <Pressable style={styles.glassBtn} onPress={() => { tap(); navigation.dispatch({ type: 'OPEN_DRAWER' }); }} accessibilityLabel="Menu">
            <Ionicons name="menu" size={22} color="#fff" />
          </Pressable>
        </Animated.View>

        <Animated.Text entering={FadeInDown.delay(80).duration(500)} style={[styles.headline, { fontFamily: fonts.extrabold }]}>
          Where clinical science meets <Text style={{ color: brand.accent }}>modern physiotherapy.</Text>
        </Animated.Text>

        <Animated.View entering={FadeInDown.delay(140).duration(500)}>
          <Pressable style={styles.search} onPress={() => router.navigate('/explore')} accessibilityRole="search">
            <Ionicons name="search" size={18} color="rgba(255,255,255,0.8)" />
            <Text style={[styles.searchText, { fontFamily: fonts.medium }]}>Search issues, webinars, experts</Text>
          </Pressable>
        </Animated.View>

        {/* Featured latest issue */}
        <Animated.View entering={FadeInDown.delay(220).duration(600)}>
          <Pressable onPress={() => { tap(); openContent(latest); }} style={styles.featured}>
            <View style={[styles.coverShadow, { transform: [{ rotate: '-4deg' }] }]}>
              <Image source={latest.image} style={styles.featuredCover} contentFit="cover" transition={300} />
            </View>
            <View style={{ flex: 1, gap: 8 }}>
              <View style={styles.liveChip}>
                <View style={styles.dot} />
                <Text style={[styles.liveText, { fontFamily: fonts.bold }]}>LATEST ISSUE</Text>
              </View>
              <Text style={[styles.featuredTitle, { fontFamily: fonts.extrabold }]}>{latest.title}</Text>
              <Text style={[styles.featuredMeta, { fontFamily: fonts.medium }]}>Peer-reviewed · DOI indexed · Open access</Text>
              <View style={styles.featuredActions}>
                <View style={styles.readBtn}>
                  <Text style={[styles.readText, { fontFamily: fonts.bold }]}>Read now</Text>
                  <Ionicons name="arrow-forward" size={14} color={brand.primaryDark} />
                </View>
                <BookmarkButton id={latest.id} onDark size={24} />
              </View>
            </View>
          </Pressable>
        </Animated.View>
      </LinearGradient>

      {/* STATS (overlaps the hero) */}
      <Animated.View entering={FadeInDown.delay(300).duration(500)}
        style={[styles.stats, shadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {stats.map((s, i) => (
          <View key={s.id} style={[styles.stat, i > 0 && { borderLeftWidth: StyleSheet.hairlineWidth, borderColor: colors.border }]}>
            <Text style={{ fontFamily: fonts.extrabold, fontSize: 22, color: colors.primary }}>{s.value}</Text>
            <Text style={{ fontFamily: fonts.medium, fontSize: 11, color: colors.muted, marginTop: 2 }}>{s.label}</Text>
          </View>
        ))}
      </Animated.View>

      {/* QUICK ACTIONS */}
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
            <LinearGradient colors={[brand.primary, brand.primaryDark]} style={styles.journalIcon}>
              <Ionicons name={j.icon} size={22} color="#fff" />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.extrabold, fontSize: 16, color: colors.text }}>{j.short}</Text>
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
      <SectionHeader eyebrow="The people behind it" title="Editorial board" onPress={() => router.push('/board')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
        {boardMembers.slice(0, 10).map((m) => (
          <Pressable key={m.id} style={{ width: 92, alignItems: 'center' }} onPress={() => router.push('/board')}>
            <LinearGradient colors={[brand.accent, brand.primary, brand.primaryDark]} style={styles.ring}>
              <Image source={m.image} style={[styles.avatar, { borderColor: colors.background, backgroundColor: colors.placeholder }]} contentFit="cover" transition={250} />
            </LinearGradient>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 11.5, color: colors.text, textAlign: 'center', marginTop: 8 }} numberOfLines={2}>{m.title}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* WHY */}
      <View style={styles.why}>
        {highlights.map((h) => (
          <View key={h.id} style={[styles.whyItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name={h.icon} size={22} color={colors.primary} />
            <Text style={{ fontFamily: fonts.bold, fontSize: 12, color: colors.text, marginTop: 8 }}>{h.title}</Text>
            <Text style={{ fontFamily: fonts.regular, fontSize: 10.5, lineHeight: 15, color: colors.muted, marginTop: 2 }}>{h.text}</Text>
          </View>
        ))}
      </View>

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
        <LinearGradient colors={[brand.deep, brand.primaryDark, brand.primary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.cta}>
          <View style={styles.orbB} pointerEvents="none" />
          <Text style={{ fontFamily: fonts.extrabold, fontSize: 21, lineHeight: 28, color: '#fff' }}>Never miss an edition.</Text>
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
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 24, paddingBottom: 64, borderBottomLeftRadius: 38, borderBottomRightRadius: 38, overflow: 'hidden' },
  orbA: { position: 'absolute', top: -70, right: -60, width: 230, height: 230, borderRadius: 115, backgroundColor: 'rgba(112,241,252,0.14)' },
  orbB: { position: 'absolute', bottom: -80, left: -50, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(0,157,254,0.22)' },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandMark: { width: 50, height: 50, borderRadius: 18, backgroundColor: brand.primaryLight, alignItems: 'center', justifyContent: 'center' },
  hello: { fontSize: 12, color: brand.primaryLight, opacity: 0.9 },
  heroName: { fontSize: 20, color: '#fff' },
  glassBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.3)' },
  headline: { fontSize: 27, lineHeight: 35, color: '#fff', marginTop: 24, letterSpacing: -0.5 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 20, height: 50, paddingHorizontal: 18, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.3)' },
  searchText: { fontSize: 13.5, color: 'rgba(255,255,255,0.8)' },
  featured: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 22, padding: 16, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.28)' },
  coverShadow: { boxShadow: '0px 14px 28px rgba(0,0,0,0.45)', borderRadius: 10 },
  featuredCover: { width: 112, aspectRatio: 0.707, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.2)' },
  liveChip: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(112,241,252,0.18)' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: brand.accent },
  liveText: { fontSize: 9.5, letterSpacing: 1.4, color: brand.accent },
  featuredTitle: { fontSize: 24, lineHeight: 29, color: '#fff', letterSpacing: -0.4 },
  featuredMeta: { fontSize: 11, lineHeight: 16, color: brand.primaryLight, opacity: 0.9 },
  featuredActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  readBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10, ...glow },
  readText: { color: brand.primaryDark, fontSize: 13 },
  stats: { flexDirection: 'row', marginHorizontal: 24, marginTop: -36, borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, paddingVertical: 16 },
  stat: { flex: 1, alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, marginTop: 22, rowGap: 16 },
  gridItem: { width: '25%', alignItems: 'center' },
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