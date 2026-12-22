import { Platform, type ViewStyle } from 'react-native';

export const colors = {
  navy: '#0F2A4A',
  navyDeep: '#0A1E36',
  navySoft: '#1B4B7F',
  primary: '#1D4ED8',
  accent: '#DBEAFE',
  background: '#F4F6FA',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  text: '#0F172A',
  textMuted: '#5B6B80',
  textOnNavy: '#FFFFFF',
  textOnNavyMuted: '#B9C9DD',
  success: '#0F766E',
  successSoft: '#CCFBF1',
  danger: '#B91C1C',
  field: '#F8FAFC',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  title: 24,
  heading: 18,
  body: 15,
  small: 13,
  tiny: 11,
} as const;

/** Platform specific card shadow. */
export const cardShadow: ViewStyle =
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.navyDeep,
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
    },
    android: { elevation: 3 },
    default: {},
  }) ?? {};

/** Platform specific shadow for pressed / floating elements. */
export const raisedShadow: ViewStyle =
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.navyDeep,
      shadowOpacity: 0.16,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
    },
    android: { elevation: 6 },
    default: {},
  }) ?? {};
