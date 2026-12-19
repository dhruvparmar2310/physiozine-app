import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { brand, fonts } from '../constants/theme';

// Profile picture with a gradient ring. Falls back to initials.
export default function Avatar({ uri, initials = 'G', size = 56, ring = true }) {
  const inner = size - (ring ? 6 : 0);
  return (
    <LinearGradient colors={[brand.accent, brand.primary, brand.primaryDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[styles.inner, { width: inner, height: inner, borderRadius: inner / 2 }]}>
        {uri
          ? <Image source={uri} style={{ width: inner, height: inner }} contentFit="cover" transition={200} />
          : <Text style={[styles.initials, { fontSize: size * 0.34 }]}>{initials}</Text>}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  inner: { overflow: 'hidden', backgroundColor: brand.deep, alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: fonts.bold, color: brand.white, letterSpacing: 0.5 },
});
