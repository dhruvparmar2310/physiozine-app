import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { tap } from '../hooks/useHaptics';
import { useTheme } from '../hooks/useTheme';
import { addRecent } from '../store/appStore';
import BookmarkButton from './BookmarkButton';

export async function openContent(item) {
  addRecent(item.id);
  if (item.type === 'Editorial board') {
    router.push('/board');
    return;
  }
  try {
    await Linking.openURL(item.url);
  } catch {
    Alert.alert('Could not open', 'Check your connection and try again.');
  }
}

const badge = { Magazines: 'book', Webinars: 'play-circle', 'Editorial board': 'person-circle' };

// Premium list card used in Explore and Saved.
export default function ContentRow({ item }) {
  const { colors, fonts, radius, shadow } = useTheme();
  const portrait = item.type !== 'Webinars';
  return (
    <Pressable accessibilityRole="button" onPress={() => { tap(); openContent(item); }}
      style={({ pressed }) => [styles.card, shadow,
        { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg, opacity: pressed ? 0.85 : 1 }]}>
      <View style={[styles.thumbWrap, { borderRadius: radius.md, backgroundColor: colors.placeholder },
        portrait ? { width: 66, height: 88 } : { width: 108, height: 66 }]}>
        {item.image && <Image source={item.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />}
        {item.type === 'Webinars' && (
          <View style={styles.play}><Ionicons name="play" size={16} color="#fff" /></View>
        )}
      </View>
      <View style={styles.text}>
        <View style={[styles.tag, { backgroundColor: colors.chip }]}>
          <Ionicons name={badge[item.type] ?? 'document'} size={11} color={colors.primary} />
          <Text style={{ color: colors.primary, fontFamily: fonts.bold, fontSize: 10, letterSpacing: 0.6 }}>
            {item.type.toUpperCase()}
          </Text>
        </View>
        <Text style={[styles.title, { color: colors.text, fontFamily: fonts.semibold }]} numberOfLines={2}>{item.title}</Text>
        <Text style={{ color: colors.muted, fontFamily: fonts.regular, fontSize: 12 }} numberOfLines={1}>{item.subtitle}</Text>
      </View>
      {item.type !== 'Editorial board' && <BookmarkButton id={item.id} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderWidth: StyleSheet.hairlineWidth, marginBottom: 14 },
  thumbWrap: { overflow: 'hidden' },
  play: {
    position: 'absolute', alignSelf: 'center', top: '50%', marginTop: -16, width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(0,88,143,0.75)', alignItems: 'center', justifyContent: 'center',
  },
  text: { flex: 1, gap: 5 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  title: { fontSize: 14, lineHeight: 20 },
});
