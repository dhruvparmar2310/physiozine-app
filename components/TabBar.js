import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { gradients, glow } from '../constants/theme';
import { tap } from '../hooks/useHaptics';
import { useTheme } from '../hooks/useTheme';

const icons = {
  index: 'home',
  explore: 'compass',
  clinical: 'medkit',
  saved: 'bookmark',
  settings: 'settings',
};

export default function TabBar({ state, descriptors }) {
  const { bottom } = useSafeAreaInsets();
  const { colors, fonts, isDark, shadow } = useTheme();

  return (
    <View style={[styles.wrap, { bottom: Math.max(bottom, 12) }]} pointerEvents="box-none">
      <View style={[styles.shadow, shadow]}>
        <View style={[styles.dock, { borderColor: colors.glassBorder }]}>
          {Platform.OS === 'ios' ? (
            <BlurView intensity={80} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
          ) : null}
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: Platform.OS === 'ios' ? colors.glass : isDark ? 'rgba(14,29,54,0.94)' : 'rgba(255,255,255,0.94)' },
            ]}
          />
          {/* iOS-style specular highlight along the top edge */}
          <View pointerEvents="none" style={[styles.highlight, { backgroundColor: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.9)' }]} />
          {state.routes.map((route, i) => {
            const active = state.index === i;
            const iconName = icons[route.name] ?? 'ellipse';
            const title = descriptors[route.key]?.options?.title ?? route.name;

            const onPress = () => {
              tap();
              if (active) return;
              router.navigate(route.name === 'index' ? '/' : `/${route.name}`);
            };

            return (
              <Animated.View
                key={route.key}
                layout={LinearTransition.springify().damping(20).stiffness(220)}
                style={{ flexGrow: active ? 2.3 : 1, flexBasis: 0 }}
              >
                <Pressable
                  onPress={onPress}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={title}
                  style={styles.hit}
                >
                  {active ? (
                    <LinearGradient
                      colors={gradients.aurora}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={[styles.pill, glow]}
                    >
                      <Ionicons name={iconName} size={20} color="#fff" />
                      <Animated.Text
                        entering={FadeIn.duration(200)}
                        exiting={FadeOut.duration(80)}
                        numberOfLines={1}
                        style={[styles.label, { fontFamily: fonts.bold }]}
                      >
                        {title}
                      </Animated.Text>
                    </LinearGradient>
                  ) : (
                    <View style={styles.pill}>
                      <Ionicons name={`${iconName}-outline`} size={22} color={colors.muted} />
                    </View>
                  )}
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16 },
  shadow: { borderRadius: 34 },
  dock: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 68,
    borderRadius: 34,
    padding: 8,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  highlight: { position: 'absolute', top: 0, left: 24, right: 24, height: 1 },
  hit: { height: 52, justifyContent: 'center' },
  pill: {
    height: 50,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  label: { color: '#fff', fontSize: 12 },
});