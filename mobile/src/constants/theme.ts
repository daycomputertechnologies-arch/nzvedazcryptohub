export const Colors = {
  bg: '#050914',
  bgElevated: '#0A1222',
  surface: '#0E1729',
  surface2: '#13203A',
  border: 'rgba(148, 163, 184, 0.16)',
  borderStrong: 'rgba(148, 163, 184, 0.32)',
  text: '#E8EEF9',
  textSecondary: '#A7B4C9',
  textMuted: '#7C8BA5',
  blue: '#3B82F6',
  teal: '#14B8A6',
  blueSoft: 'rgba(59, 130, 246, 0.15)',
  tealSoft: 'rgba(20, 184, 166, 0.15)',
  positive: '#22C55E',
  positiveSoft: 'rgba(34, 197, 94, 0.14)',
  negative: '#F43F5E',
  negativeSoft: 'rgba(244, 63, 94, 0.14)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245, 158, 11, 0.14)',
  white: '#FFFFFF',
  overlay: 'rgba(5, 9, 20, 0.86)',
} as const;

export type ColorName = keyof typeof Colors;

export const Fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semiBold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  huge: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const MaxContentWidth = 760;
export const BottomTabSpace = 96;
