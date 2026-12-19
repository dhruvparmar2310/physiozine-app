// PhysioZine design tokens. Brand palette comes from the website's CSS variables.
export const brand = {
  primary: '#009dfe',
  primaryLight: '#b4eef3',
  primaryDark: '#00588f',
  accent: '#70f1fc', // --input-placeholder
  white: '#ffffff',
  black: '#000000',
  secondary100: '#d9d9d9',
  secondary200: '#c0c0c0',
  secondary400: '#8e8e8e',
  deep: '#012A45', // darkest shade derived from primaryDark, used for gradients
  ink: '#031521',
};

export const lightColors = {
  background: '#F4F9FD',
  surface: '#FFFFFF',
  surfaceAlt: '#E8F2F9',
  text: '#06202F',
  textSoft: '#3E5A6E',
  muted: '#7A8D9C',
  border: 'rgba(0, 88, 143, 0.10)',
  primary: brand.primary,
  primaryDark: brand.primaryDark,
  primaryLight: brand.primaryLight,
  accent: brand.accent,
  onPrimary: '#FFFFFF',
  chip: '#E3F1FB',
  danger: '#D6453D',
  success: '#12A36B',
  placeholder: '#DCE9F2',
  overlay: 'rgba(3, 21, 33, 0.45)',
};

export const darkColors = {
  background: '#04101A',
  surface: '#0B1D2B',
  surfaceAlt: '#112A3D',
  text: '#EAF5FC',
  textSoft: '#B4CBDA',
  muted: '#7E97A9',
  border: 'rgba(180, 238, 243, 0.10)',
  primary: '#2CB0FF',
  primaryDark: brand.primaryDark,
  primaryLight: brand.primaryLight,
  accent: brand.accent,
  onPrimary: '#FFFFFF',
  chip: '#123248',
  danger: '#FF6B62',
  success: '#34D399',
  placeholder: '#16324A',
  overlay: 'rgba(0, 0, 0, 0.6)',
};

export const fonts = {
  regular: 'Montserrat_400Regular',
  medium: 'Montserrat_500Medium',
  semibold: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
  extrabold: 'Montserrat_800ExtraBold',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { sm: 10, md: 16, lg: 22, xl: 30, pill: 999 };

// Height the floating dock occupies, so scroll views can leave room beneath it.
export const DOCK_SPACE = 112;

export const shadow = (isDark) => ({
  boxShadow: isDark ? '0px 10px 30px rgba(0, 0, 0, 0.45)' : '0px 10px 30px rgba(0, 88, 143, 0.16)',
});
export const glow = { boxShadow: '0px 8px 24px rgba(0, 157, 254, 0.40)' };
