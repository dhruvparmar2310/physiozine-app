import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Mesh from '../components/Mesh';
import BookmarkButton from '../components/BookmarkButton';
import { openContent } from '../components/ContentRow';
import { brand, gradients } from '../constants/theme';
import { tap } from '../hooks/useHaptics';
import { useTheme } from '../hooks/useTheme';
import { magazines } from '../services/contentService';

const [latest, ...older] = magazines;

export default function MagazinesScreen() {
  const { colors, fonts, radius, shadow } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
    <Mesh />
    <FlatList
      data={older}
      numColumns={3}
      keyExtractor={(issue) => issue.id}
      showsVerticalScrollIndicator={false}
      columnWrapperStyle={{ gap: 12, paddingHorizontal: 20 }}
      contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      ListHeaderComponent={
        <View>
          <Pressable onPress={() => { tap(); openContent(latest); }} style={{ marginHorizontal: 24, marginTop: 4 }}>
            <LinearGradient colors={gradients.featured} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.featured}>
              <View style={styles.coverShadow}>
                <Image source={latest.image} style={styles.featuredCover} contentFit="cover" transition={250} />
              </View>
              <View style={{ flex: 1, gap: 8 }}>
                <Text style={{ fontFamily: fonts.bold, fontSize: 10, letterSpacing: 1.5, color: brand.accent }}>LATEST ISSUE</Text>
                <Text style={{ fontFamily: fonts.extrabold, textTransform: 'uppercase', fontSize: 30, color: '#fff' }}>{latest.title}</Text>
                <View style={styles.read}>
                  <Text style={{ fontFamily: fonts.bold, fontSize: 12.5, color: brand.primaryDark }}>Read now</Text>
                  <Ionicons name="arrow-forward" size={13} color={brand.primaryDark} />
                </View>
              </View>
              <BookmarkButton id={latest.id} onDark size={22} style={{ position: 'absolute', top: 14, right: 14 }} />
            </LinearGradient>
          </Pressable>
          <Text style={{ fontFamily: fonts.extrabold, textTransform: 'uppercase', fontSize: 34, color: colors.text, marginHorizontal: 20, marginTop: 28, marginBottom: 14 }}>
            All editions
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <Pressable style={{ flex: 1, marginBottom: 22 }} accessibilityRole="button" accessibilityLabel={`Read ${item.title} issue`}
          onPress={() => { tap(); openContent(item); }}>
          <View style={[shadow, { borderRadius: radius.md }]}>
            <Image source={item.image} style={[styles.cover, { borderRadius: radius.md, backgroundColor: colors.placeholder }]} contentFit="cover" transition={250} />
          </View>
          <View style={styles.meta}>
            <Text style={{ flex: 1, fontFamily: fonts.semibold, fontSize: 11, color: colors.text }} numberOfLines={1}>{item.title}</Text>
            <BookmarkButton id={item.id} size={16} />
          </View>
        </Pressable>
      )}
    />
    </View>
  );
}

const styles = StyleSheet.create({
  featured: { flexDirection: 'row', alignItems: 'center', gap: 18, padding: 18, borderRadius: 28 },
  coverShadow: { boxShadow: '0px 12px 24px rgba(0,0,0,0.4)', borderRadius: 10 },
  featuredCover: { width: 104, aspectRatio: 0.707, borderRadius: 10 },
  read: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9, marginTop: 4 },
  cover: { width: '100%', aspectRatio: 0.707 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10 },
});
