import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../hooks/useTheme';

export default function SectionHeader({ eyebrow, title, onPress, action = 'See all' }) {
  const { colors, fonts, spacing } = useTheme();
  return (
    <View style={[styles.row, { paddingHorizontal: spacing.lg, marginTop: spacing.xl, marginBottom: spacing.xs }]}>
      <View style={{ flex: 1 }}>
        {!!eyebrow && <Text style={[styles.eyebrow, { color: colors.primary, fontFamily: fonts.bold }]}>{eyebrow}</Text>}
        <Text style={[styles.title, { color: colors.text, fontFamily: fonts.extrabold }]}>{title}</Text>
      </View>
      {onPress && (
        <Pressable onPress={onPress} hitSlop={12} style={styles.action}>
          <Text style={{ color: colors.primary, fontFamily: fonts.semibold, fontSize: 13 }}>{action}</Text>
          <Ionicons name="chevron-forward" size={14} color={colors.primary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  eyebrow: { fontSize: 11, letterSpacing: 1.6, textTransform: 'uppercase', marginBottom: 2 },
  title: { fontSize: 21, letterSpacing: -0.3 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingBottom: 3 },
});
