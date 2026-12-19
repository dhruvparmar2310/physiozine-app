import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';

import { brand, fonts } from '../constants/theme';

export default function SplashOverlay({ duration = 1100, onFinish }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onFinish?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onFinish]);

  if (!visible) return null;

  return (
    <Animated.View exiting={FadeOut.duration(260)} style={styles.root} pointerEvents="auto">
      <LinearGradient
        colors={[brand.ink, brand.deep, brand.primaryDark, brand.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.fill}
      >
        <View style={styles.orb} />
        <View style={styles.mark}>
          <Ionicons name="medical" size={40} color={brand.primaryDark} />
        </View>
        <Text style={[styles.brandName, { fontFamily: fonts.extrabold }]}>PhysioZine</Text>
        <Text style={[styles.subBrand, { fontFamily: fonts.semibold }]}>
          PHYSIOZINE · IJOPT · IJMAHP
        </Text>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  fill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  orb: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(112,241,252,0.14)',
  },
  mark: {
    width: 84,
    height: 84,
    borderRadius: 28,
    backgroundColor: brand.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  brandName: {
    fontSize: 30,
    color: '#fff',
    letterSpacing: -0.6,
  },
  subBrand: {
    fontSize: 11.5,
    letterSpacing: 1.8,
    color: brand.primaryLight,
    marginTop: 8,
    opacity: 0.9,
  },
});