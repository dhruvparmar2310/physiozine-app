import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ContentRow from '../../../components/ContentRow';
import { brand, DOCK_SPACE, glow } from '../../../constants/theme';
import { useTheme } from '../../../hooks/useTheme';
import { findMany } from '../../../services/contentService';
import { useAppStore } from '../../../store/appStore';

export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const { colors, fonts } = useTheme();
  const { saved } = useAppStore();
  const items = findMany(saved);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ContentRow item={item} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 14, paddingBottom: DOCK_SPACE + insets.bottom, flexGrow: 1 }}
        ListHeaderComponent={
          <View style={{ marginBottom: 18 }}>
            <Text style={[styles.title, { color: colors.text, fontFamily: fonts.extrabold }]}>Saved</Text>
            <Text style={{ color: colors.muted, fontFamily: fonts.medium, fontSize: 13, marginTop: 2 }}>
              {items.length ? `${items.length} item${items.length > 1 ? 's' : ''} in your reading list` : 'Your personal reading list'}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <LinearGradient colors={[brand.primary, brand.primaryDark]} style={[styles.badge, glow]}>
              <Ionicons name="bookmark" size={34} color="#fff" />
            </LinearGradient>
            <Text style={{ fontFamily: fonts.extrabold, fontSize: 20, color: colors.text, marginTop: 22 }}>Nothing saved yet</Text>
            <Text style={{ fontFamily: fonts.regular, fontSize: 13, lineHeight: 20, color: colors.muted, textAlign: 'center', marginTop: 6, maxWidth: 260 }}>
              Tap the bookmark on any magazine or webinar to keep it here for later.
            </Text>
            <Pressable onPress={() => router.navigate('/explore')} style={[styles.btn, { backgroundColor: colors.primary }]}>
              <Text style={{ fontFamily: fonts.bold, color: '#fff', fontSize: 13.5 }}>Browse library</Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, letterSpacing: -0.6 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60 },
  badge: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
  btn: { marginTop: 22, paddingHorizontal: 26, paddingVertical: 13, borderRadius: 999 },
});
