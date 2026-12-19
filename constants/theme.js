// PhysioZine design tokens: "G1" style. Aurora blue gradient, condensed display type, iOS-style glass.
export const brand = {
  primary: '#1a7bff', // electric
  primaryLight: '#b4eef3',
  primaryDark: '#0b3fb3', // sapphire
  accent: '#6ee7ff', // ice cyan
  white: '#ffffff',
  black: '#000000',
  secondary100: '#d9d9d9',
  secondary200: '#c0c0c0',
  secondary400: '#8e8e8e',
  deep: '#021a4a',
  ink: '#050c1a', // midnight
};

// Premium aurora gradients reused across the app.
export const gradients = {
  aurora: ['#6ee7ff', '#1a7bff', '#0b3fb3'],
  featured: ['#0b3fb3', '#1a7bff', '#6ee7ff'],
  night: ['#050c1a', '#021a4a', '#0b3fb3'],
};

export const lightColors = {
  background: '#F4F9FD',
  surface: '#FFFFFF',
  surfaceAlt: '#E8F2F9',
  text: '#06202F',
  textSoft: '#3E5A6E',
  muted: '#7A8D9C',
  border: 'rgba(0, 88, 143, 0.12)',
  primary: brand.primary,
  primaryDark: brand.primaryDark,
  primaryLight: brand.primaryLight,
  accent: '#0b6be0', // readable accent on light surfaces
  onPrimary: '#FFFFFF',
  chip: '#E3F1FB',
  danger: '#D6453D',
  success: '#12A36B',
  placeholder: '#DCE9F2',
  overlay: 'rgba(3, 21, 33, 0.45)',
  glass: 'rgba(255, 255, 255, 0.55)',
  glassBorder: 'rgba(255, 255, 255, 0.9)',
  meshTop: 'rgba(26, 123, 255, 0.22)',
  meshBottom: 'rgba(244, 249, 253, 0)',
};

export const darkColors = {
  background: '#050c1a',
  surface: '#0E1D36',
  surfaceAlt: '#12284A',
  text: '#E8F2FF',
  textSoft: '#B4CBE3',
  muted: '#7F9BB8',
  border: 'rgba(150, 200, 255, 0.14)',
  primary: '#2f8bff',
  primaryDark: brand.primaryDark,
  primaryLight: brand.primaryLight,
  accent: '#6cc4ff',
  onPrimary: '#FFFFFF',
  chip: '#123058',
  danger: '#FF6B62',
  success: '#34D399',
  placeholder: '#16324A',
  overlay: 'rgba(0, 0, 0, 0.6)',
  glass: 'rgba(20, 40, 76, 0.45)',
  glassBorder: 'rgba(160, 210, 255, 0.28)',
  meshTop: 'rgba(30, 140, 255, 0.45)',
  meshBottom: 'rgba(5, 12, 26, 0)',
};

// regular..bold = Inter Tight (UI text). extrabold = Big Shoulders Display Black (condensed titles & numbers).
export const fonts = {
  regular: 'InterTight_400Regular',
  medium: 'InterTight_500Medium',
  semibold: 'InterTight_600SemiBold',
  bold: 'InterTight_700Bold',
  extrabold: 'BigShouldersDisplay_900Black',
};

// Spread into a Text style for a condensed uppercase display title.
export const display = (size = 40) => ({
  fontFamily: fonts.extrabold,
  fontSize: size,
  lineHeight: size * 0.98,
  letterSpacing: 0.3,
  textTransform: 'uppercase',
});

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { sm: 10, md: 16, lg: 22, xl: 30, pill: 999 };

// Height the floating dock occupies, so scroll views can leave room beneath it.
export const DOCK_SPACE = 112;

export const shadow = (isDark) => ({
  boxShadow: isDark ? '0px 10px 30px rgba(0, 0, 0, 0.4)' : '0px 10px 30px rgba(0, 88, 143, 0.14)',
});
export const glow = { boxShadow: '0px 8px 22px rgba(26, 123, 255, 0.45)' };
