import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Linking, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { FORCE_UPDATE_ENABLED, UPDATE_CHECK_URL } from '../constants/update';
import { fonts, glow, gradients, display } from '../constants/theme';
import { useTheme } from '../hooks/useTheme';

// "1.0.10" > "1.0.9" -> true (compares each number, not text)
const isNewer = (latest, current) => {
  const a = String(latest).split('.').map((n) => parseInt(n, 10) || 0);
  const b = String(current).split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  }
  return false;
};

// Blocks the whole app with a popup that cannot be closed while a newer version exists.
export default function UpdateGate() {
  const { colors } = useTheme();
  const installed = Constants.expoConfig?.version ?? '0.0.0';
  const [info, setInfo] = useState(null);
  const [progress, setProgress] = useState(null); // null = idle, 0..1 = downloading
  const [error, setError] = useState('');
  const busy = useRef(false);

  const check = useCallback(async () => {
    if (!FORCE_UPDATE_ENABLED || Platform.OS !== 'android' || Constants.appOwnership === 'expo') return;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch(`${UPDATE_CHECK_URL}?t=${Date.now()}`, { cache: 'no-store', signal: ctrl.signal });
      clearTimeout(timer);
      const data = await res.json();
      // Only the latest version is ever offered, whatever older versions exist.
      if (data?.latestVersion && data?.apkUrl && isNewer(data.latestVersion, installed)) setInfo(data);
      else setInfo(null);
    } catch {
      // Offline or file missing: let the person use the app normally.
    }
  }, [installed]);

  useEffect(() => {
    check();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check());
    return () => sub.remove();
  }, [check]);

  const update = async () => {
    if (!info || busy.current) return;
    busy.current = true;
    setError('');
    try {
      setProgress(0);
      const target = `${FileSystem.cacheDirectory}physiozine-${info.latestVersion}.apk`;
      await FileSystem.deleteAsync(target, { idempotent: true });
      const dl = FileSystem.createDownloadResumable(info.apkUrl, target, {}, (p) => {
        if (p.totalBytesExpectedToWrite > 0) setProgress(p.totalBytesWritten / p.totalBytesExpectedToWrite);
      });
      const result = await dl.downloadAsync();
      if (!result?.uri) throw new Error('download failed');
      const contentUri = await FileSystem.getContentUriAsync(result.uri);
      // Opens Android's installer. The person taps "Update"/"Install" once.
      await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
        data: contentUri,
        flags: 1,
        type: 'application/vnd.android.package-archive',
      });
    } catch {
      setError('Could not install automatically. Use the browser download below.');
    } finally {
      setProgress(null);
      busy.current = false;
    }
  };

  if (!info) return null;
  const downloading = progress !== null;

  return (
    // onRequestClose does nothing, so the Back button cannot dismiss this popup.
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={() => {}}>
      <View style={styles.scrim}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.glassBorder }]}>
          <LinearGradient colors={gradients.aurora} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.icon, glow]}>
            <Text style={styles.arrow}>↓</Text>
          </LinearGradient>
          <Text style={{ ...display(38), color: colors.text, textAlign: 'center', marginTop: 18 }}>Update required</Text>
          <Text style={[styles.body, { color: colors.textSoft, fontFamily: fonts.medium }]}>
            PhysioZine {info.latestVersion} is available. You are using {installed}. Please update to keep using the app.
          </Text>
          {!!info.notes && (
            <Text style={[styles.notes, { color: colors.muted, fontFamily: fonts.medium, backgroundColor: colors.surfaceAlt }]}>
              {info.notes}
            </Text>
          )}

          {downloading ? (
            <View style={{ alignSelf: 'stretch', marginTop: 20 }}>
              <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]}>
                <LinearGradient colors={gradients.aurora} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 8, borderRadius: 4, width: `${Math.round((progress || 0) * 100)}%` }} />
              </View>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 8 }}>
                Downloading {Math.round((progress || 0) * 100)}%
              </Text>
            </View>
          ) : (
            <Pressable onPress={update} style={[styles.btnWrap, glow]} accessibilityRole="button">
              <LinearGradient colors={gradients.aurora} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btn}>
                {busy.current ? <ActivityIndicator color="#fff" /> : <Text style={[styles.btnText, { fontFamily: fonts.bold }]}>Update now</Text>}
              </LinearGradient>
            </Pressable>
          )}

          {!!error && <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.danger, textAlign: 'center', marginTop: 12 }}>{error}</Text>}
          {!downloading && (
            <Pressable onPress={() => Linking.openURL(info.apkUrl).catch(() => {})} style={{ paddingVertical: 12 }}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 12.5, color: colors.accent }}>Download in browser instead</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(3,12,28,0.78)', justifyContent: 'center', padding: 24 },
  card: { borderRadius: 28, borderWidth: StyleSheet.hairlineWidth, padding: 24, alignItems: 'center' },
  icon: { width: 68, height: 68, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  arrow: { color: '#fff', fontSize: 34, fontWeight: '700', marginTop: -2 },
  body: { fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 10 },
  notes: { fontSize: 12.5, lineHeight: 18, textAlign: 'center', marginTop: 12, padding: 12, borderRadius: 14, alignSelf: 'stretch', overflow: 'hidden' },
  btnWrap: { alignSelf: 'stretch', marginTop: 20, borderRadius: 27 },
  btn: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontSize: 15 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
});
