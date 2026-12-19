import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Mesh from '../components/Mesh';
import { gradients } from '../constants/theme';
import { useTheme } from '../hooks/useTheme';
import { boardMembers } from '../services/contentService';

function Member({ member }) {
  const { colors, fonts, shadow } = useTheme();
  return (
    <View style={[styles.member, shadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <LinearGradient colors={gradients.aurora} style={styles.ring}>
        <Image source={member.image} style={[styles.photo, { borderColor: colors.surface, backgroundColor: colors.placeholder }]} contentFit="cover" transition={250} />
      </LinearGradient>
      <View style={styles.text}>
        <View style={[styles.tag, { backgroundColor: colors.chip }]}>
          <Text style={{ color: colors.primary, fontFamily: fonts.bold, fontSize: 10, letterSpacing: 0.6 }}>
            {member.group.replace(/([a-z])([A-Z])/g, '$1 $2').toUpperCase()}
          </Text>
        </View>
        <Text style={{ fontFamily: fonts.extrabold, textTransform: 'uppercase', fontSize: 22, color: colors.text }}>{member.title}</Text>
        {!!member.education && <Text style={{ fontFamily: fonts.medium, fontSize: 12, lineHeight: 18, color: colors.muted }}>{member.education}</Text>}
        {!!member.subtitle && member.subtitle !== member.education && (
          <Text style={{ fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.muted }}>{member.subtitle}</Text>
        )}
        {member.roles.map((role) => (
          <Text key={role} style={{ fontFamily: fonts.semibold, fontSize: 12, lineHeight: 18, color: colors.textSoft }}>{role}</Text>
        ))}
      </View>
    </View>
  );
}

export default function BoardScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
    <Mesh height={300} />
    <FlatList
      data={boardMembers}
      keyExtractor={(member) => member.id}
      renderItem={({ item }) => <Member member={item} />}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 4, paddingBottom: insets.bottom + 40 }}
    />
    </View>
  );
}

const styles = StyleSheet.create({
  member: { flexDirection: 'row', gap: 16, padding: 16, borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, marginBottom: 10, alignItems: 'flex-start' },
  ring: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
  photo: { width: 76, height: 76, borderRadius: 38, borderWidth: 3 },
  text: { flex: 1, gap: 3 },
  tag: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, marginBottom: 3 },
});
