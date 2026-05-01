export const colors = {
  background: '#020617',
  surface: 'rgba(6, 78, 59, 0.56)',
  surfaceStrong: 'rgba(5, 46, 43, 0.82)',
  surfaceMuted: 'rgba(2, 6, 23, 0.28)',
  primary: '#10b981',
  secondary: '#34d399',
  success: '#10b981',
  danger: '#ef4444',
  warning: '#f59e0b',
  info: '#0ea5e9',
  light: 'rgba(6, 78, 59, 0.56)',
  dark: '#020617',
  gray: {
    50: 'rgba(230, 244, 241, 0.98)',
    100: 'rgba(230, 244, 241, 0.9)',
    200: 'rgba(16, 185, 129, 0.18)',
    300: 'rgba(16, 185, 129, 0.28)',
    400: 'rgba(230, 244, 241, 0.55)',
    500: 'rgba(230, 244, 241, 0.68)',
    600: 'rgba(230, 244, 241, 0.8)',
    700: 'rgba(230, 244, 241, 0.88)',
    800: 'rgba(230, 244, 241, 0.94)',
    900: '#E6F4F1',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
    fontFamily: 'PlayfairDisplay_700Bold',
  },
  h2: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
    fontFamily: 'PlayfairDisplay_700Bold',
  },
  h3: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 32,
    fontFamily: 'PlayfairDisplay_600SemiBold',
  },
  h4: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
    fontFamily: 'PlayfairDisplay_600SemiBold',
  },
  body: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
    fontFamily: 'Manrope_400Regular',
  },
  bodySm: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
    fontFamily: 'Manrope_400Regular',
  },
  bodyXs: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
    fontFamily: 'Manrope_400Regular',
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    fontFamily: 'Manrope_500Medium',
  },
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 24,
  full: 9999,
};

export const shadows = {
  sm: {
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 4,
  },
  md: {
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 8,
  },
  lg: {
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 30,
    elevation: 12,
  },
};

export default {
  colors,
  spacing,
  typography,
  borderRadius,
  shadows,
};
