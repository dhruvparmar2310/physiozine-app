import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Glass from '../../../components/Glass';
import Mesh from '../../../components/Mesh';
import ContentRow from '../../../components/ContentRow';
import { DOCK_SPACE, display } from '../../../constants/theme';
import { tap } from '../../../hooks/useHaptics';
import { useTheme } from '../../../hooks/useTheme';
import { allContent } from '../../../services/contentService';

const categories = [
  { id: 'All', icon: 'apps' },
  { id: 'Magazines', icon: 'book' },
  { id: 'Webinars', icon: 'videocam' },
  { id: 'Editorial board', icon: 'people' },
];

export default function ExploreScreen() {
  const { category = 'All' } = useLocalSearchParams();
  const [query, setQuery] = useState('');
  const insets = useSafeAreaInsets();
  const { colors, fonts, shadow } = useTheme();

  const search = query.trim().toLowerCase();
  const results = allContent.filter(
    (item) =>
      (category === 'All' || item.type === category) &&
      `${item.title} ${item.subtitle}`.toLowerCase().includes(search)
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <Mesh />
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text, fontFamily: fonts.extrabold }]}>Explore</Text>
        <Text style={{ color: colors.muted, fontFamily: fonts.medium, fontSize: 13, marginTop: 2 }}>
          Magazines, webinars and the people behind them
        </Text>
        <Glass style={styles.searchBox} intensity={40}>
          <Ionicons name="search" size={18} color={colors.primary} />
          <TextInput value={query} onChangeText={setQuery} placeholder="Search issues, webinars and members"
            placeholderTextColor={colors.muted} selectionColor={colors.primary}
            style={[styles.input, { color: colors.text, fontFamily: fonts.medium }]} />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={10}>
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          )}
        </Glass>
        <View style={styles.filters}>
          {categories.map((c) => {
            const on = c.id === category;
            return (
              <Pressable key={c.id} onPress={() => { tap(); router.setParams({ category: c.id }); }}
                style={[styles.chip, { backgroundColor: on ? colors.primary : colors.surface, borderColor: on ? colors.primary : colors.border }]}>
                <Ionicons name={c.icon} size={13} color={on ? '#fff' : colors.muted} />
                <Text style={{ fontFamily: fonts.semibold, fontSize: 12, color: on ? '#fff' : colors.textSoft }}>{c.id}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ContentRow item={item} />}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 6, paddingBottom: DOCK_SPACE + insets.bottom }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<Text style={{ color: colors.muted, fontFamily: fonts.medium, fontSize: 12, marginBottom: 12 }}>{results.length} results</Text>}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={40} color={colors.muted} />
            <Text style={{ color: colors.muted, fontFamily: fonts.medium, marginTop: 10, textAlign: 'center' }}>
              No matches. Try another word or category.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 24, paddingTop: 14 },
  title: { ...display(44) },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16, height: 52, paddingHorizontal: 16, borderRadius: 16 },
  input: { flex: 1, fontSize: 14, height: '100%' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, marginBottom: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth },
  empty: { alignItems: 'center', paddingTop: 60 },
});
