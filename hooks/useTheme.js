import { useColorScheme } from 'react-native';

import { darkColors, fonts, lightColors, radius, shadow, spacing } from '../constants/theme';
import { setState, useAppStore } from '../store/appStore';

// One hook gives every screen its colors, fonts and the person's theme choice.
export function useTheme() {
  const system = useColorScheme();
  const { themeMode } = useAppStore();
  const isDark = themeMode === 'system' ? system === 'dark' : themeMode === 'dark';
  return {
    isDark,
    mode: themeMode,
    setMode: (themeMode) => setState({ themeMode }),
    colors: isDark ? darkColors : lightColors,
    fonts,
    spacing,
    radius,
    shadow: shadow(isDark),
  };
}
