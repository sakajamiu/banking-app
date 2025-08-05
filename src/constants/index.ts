export const Colors = {
  primary: '#1A73E8',
  primaryDark: '#1557B0',
  secondary: '#34A853',
  accent: '#FBBC04',
  error: '#EA4335',
  warning: '#FF9800',
  background: '#FFFFFF',
  surface: '#F8F9FA',
  onSurface: '#202124',
  onBackground: '#202124',
  text: '#3C4043',
  textSecondary: '#5F6368',
  textLight: '#9AA0A6',
  border: '#DADCE0',
  divider: '#E8EAED',
  success: '#0F9D58',
  gradient: {
    primary: ['#1A73E8', '#4285F4'],
    secondary: ['#34A853', '#0F9D58'],
    accent: ['#FBBC04', '#F29900'],
    dark: ['#202124', '#3C4043'],
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const Typography = {
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semiBold: '600' as const,
    bold: '700' as const,
  },
};

export const Shadow = {
  sm: {
    boxShadow: '0px 1px 1px rgba(0, 0, 0, 0.18)',
    elevation: 1,
  },
  md: {
    boxShadow: '0px 2px 3.84px rgba(0, 0, 0, 0.25)',
    elevation: 5,
  },
  lg: {
    boxShadow: '0px 4px 4.65px rgba(0, 0, 0, 0.30)',
    elevation: 8,
  },
};

export const API_BASE_URL = 'https://6759b77c099e3090dbe2e7ad.mockapi.io/api/v1';

export const STORAGE_KEYS = {
  USER_TOKEN: 'banking_app_token',
  USER_DATA: 'banking_app_user',
  BIOMETRIC_ENABLED: 'banking_app_biometric',
  USERNAME: 'banking_app_username',
} as const;

export const ACCOUNT_TYPES = {
  checking: 'Checking',
  savings: 'Savings',
  credit: 'Credit Card',
  investment: 'Investment',
} as const;

export const TRANSACTION_CATEGORIES = [
  'Transfer',
  'Payment',
  'Deposit',
  'Withdrawal',
  'Shopping',
  'Food & Dining',
  'Transportation',
  'Bills & Utilities',
  'Entertainment',
  'Healthcare',
  'Travel',
  'Other',
] as const;
