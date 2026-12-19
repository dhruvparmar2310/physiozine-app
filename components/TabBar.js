import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { brand, glow } from '../constants/theme';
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
        <View style={[styles.dock, { borderColor: colors.border }]}>
          {Platform.OS === 'ios' ? (
            <BlurView intensity={70} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
          ) : null}
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: isDark ? 'rgba(11,29,43,0.88)' : 'rgba(255,255,255,0.90)' },
            ]}
          />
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
                      colors={[brand.primary, brand.primaryDark]}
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