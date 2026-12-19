import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View } from 'react-native';

import { useTheme } from '../hooks/useTheme';

// iOS-style frosted glass. Blurs on iOS, falls back to a translucent tint elsewhere.
export default function Glass({ children, style, intensity = 50, strong = false }) {
  const { colors, isDark } = useTheme();
  return (
    <View style={[{ overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.glassBorder }, style]}>
      {Platform.OS === 'ios' && (
        <BlurView intensity={intensity} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
      )}
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: Platform.OS === 'ios' ? colors.glass : isDark ? 'rgba(14,29,54,0.9)' : 'rgba(255,255,255,0.9)' },
          strong && { opacity: 0.9 },
        ]}
      />
      {children}
    </View>
  );
}
