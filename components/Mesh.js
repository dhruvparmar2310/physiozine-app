import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';

import { useTheme } from '../hooks/useTheme';

// Aurora glow behind a screen header (the soft blue mesh from the G1 mockups).
export default function Mesh({ height = 420 }) {
  const { colors, isDark } = useTheme();
  return (
    <>
      <LinearGradient pointerEvents="none" colors={[colors.meshTop, colors.meshBottom]}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height }} />
      <View pointerEvents="none" style={{ position: 'absolute', top: -60, left: -70, width: 220, height: 220, borderRadius: 110,
        backgroundColor: isDark ? 'rgba(110,231,255,0.10)' : 'rgba(110,231,255,0.28)' }} />
    </>
  );
}
