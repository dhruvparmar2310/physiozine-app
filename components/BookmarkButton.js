import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';

import { tap } from '../hooks/useHaptics';
import { useTheme } from '../hooks/useTheme';
import { toggleSaved, useAppStore } from '../store/appStore';

export default function BookmarkButton({ id, size = 22, onDark = false, style }) {
  const { colors } = useTheme();
  const { saved } = useAppStore();
  const on = saved.includes(id);
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable hitSlop={12} accessibilityRole="button" accessibilityLabel={on ? 'Remove from saved' : 'Save for later'}
      style={style}
      onPress={() => {
        tap();
        scale.value = withSequence(withSpring(1.35, { damping: 6 }), withSpring(1));
        toggleSaved(id);
      }}>
      <Animated.View style={anim}>
        <Ionicons name={on ? 'bookmark' : 'bookmark-outline'} size={size}
          color={on ? colors.primary : onDark ? '#FFFFFF' : colors.muted} />
      </Animated.View>
    </Pressable>
  );
}
