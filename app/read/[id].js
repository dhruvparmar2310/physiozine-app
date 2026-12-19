import { useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { useTheme } from '../../hooks/useTheme';
import { findContent, SITE_URL } from '../../services/contentService';
import { useAppStore } from '../../store/appStore';

const SIZES = { small: 15, medium: 18, large: 21 };

const toPage = (item, c, px) => `
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { margin: 0; padding: 8px 24px 40px; background: ${c.background}; color: ${c.text};
    font: ${px}px/1.75 Georgia, serif; overflow-wrap: break-word; }
  h1 { color: ${c.text}; font-size: ${px + 9}px; line-height: 1.3; }
  h3, h4, h5 { color: ${c.text}; line-height: 1.4; }
  a { color: ${c.primary}; }
  .by { font: 14px/1.5 sans-serif; color: ${c.muted}; margin-bottom: 32px; }
  img { max-width: 100%; height: auto; border-radius: 12px; }
  table { display: block; overflow-x: auto; font-size: 14px; border-collapse: collapse; }
  td, th { border: 1px solid ${c.border}; padding: 6px; }
</style>
<h1>${item.title}</h1>
<div class="by">${item.subtitle}<br>${item.meta ?? ''}</div>
${item.html || '<p>This article is available as a PDF.</p>'}`;

// Links inside the text open in the browser instead of replacing the article.
function handleLink({ url }) {
  if (url === SITE_URL || url.startsWith('about:')) return true;
  Linking.openURL(url);
  return false;
}

export default function ReaderScreen() {
  const { id } = useLocalSearchParams();
  const { colors, fonts } = useTheme();
  const { readerSize } = useAppStore();
  const item = findContent(id);

  if (!item) return <Text style={[styles.missing, { color: colors.muted, fontFamily: fonts.medium }]}>This content is no longer available.</Text>;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <WebView
        key={`${readerSize}-${colors.background}`}
        source={{ html: toPage(item, colors, SIZES[readerSize] ?? 18), baseUrl: SITE_URL }}
        originWhitelist={['*']}
        javaScriptEnabled={false}
        onShouldStartLoadWithRequest={handleLink}
        style={{ flex: 1, backgroundColor: colors.background }}
      />
      {item.url && (
        <SafeAreaView edges={['bottom']}>
          <Pressable style={[styles.button, { backgroundColor: colors.primary }]} onPress={() => Linking.openURL(item.url)}>
            <Text style={{ color: '#fff', fontFamily: fonts.bold }}>Open PDF</Text>
          </Pressable>
        </SafeAreaView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  button: { margin: 16, padding: 16, alignItems: 'center', borderRadius: 999 },
  missing: { padding: 24 },
});
