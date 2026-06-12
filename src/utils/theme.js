import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

// Color palettes for Light and Dark Modes
export const COLORS = {
  light: {
    primary: '#6366F1', // Indigo
    primaryLight: '#EEF2F6',
    secondary: '#10B981', // Emerald
    accent: '#EF4444', // Coral / Red
    background: '#F8FAFC', // Slate 50
    surface: '#FFFFFF', // Pure White
    text: '#0F172A', // Slate 900
    textSecondary: '#64748B', // Slate 500
    border: '#E2E8F0', // Slate 200
    cardShadow: {
      shadowColor: '#64748B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 3,
    },
    positive: '#10B981',
    negative: '#EF4444',
    gradient: ['#6366F1', '#4F46E5'],
    // Auth-specific gradients
    authGradient: ['#6366F1', '#8B5CF6', '#6366F1'],
    signupGradient: ['#8B5CF6', '#6366F1', '#4F46E5'],
    // Glassmorphism presets
    glass: {
      background: 'rgba(255, 255, 255, 0.18)',
      border: 'rgba(255, 255, 255, 0.35)',
    },
  },
  dark: {
    primary: '#818CF8', // Indigo 400
    primaryLight: '#1E1B4B',
    secondary: '#34D399', // Emerald 400
    accent: '#F87171', // Coral 400
    background: '#0B0F19', // Dark Slate / Blue-Black
    surface: '#151D30', // Navy Surface
    text: '#F8FAFC', // Slate 50
    textSecondary: '#94A3B8', // Slate 400
    border: '#2A354F', // Dark Navy border
    cardShadow: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.3,
      shadowRadius: 16,
      elevation: 6,
    },
    positive: '#34D399',
    negative: '#F87171',
    gradient: ['#151D30', '#0B0F19'],
    // Auth-specific gradients
    authGradient: ['#0B0F19', '#1a1040', '#0B0F19'],
    signupGradient: ['#0B0F19', '#1a1040', '#0B0F19'],
    // Glassmorphism presets
    glass: {
      background: 'rgba(21, 29, 48, 0.85)',
      border: 'rgba(129, 140, 248, 0.2)',
    },
  },
};

// Animation timing presets
export const ANIMATION = {
  fast: 200,
  medium: 400,
  slow: 800,
  spring: {
    friction: 7,
    tension: 40,
  },
};

// React Native Paper theme configs
export const paperLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: COLORS.light.primary,
    secondary: COLORS.light.secondary,
    background: COLORS.light.background,
    surface: COLORS.light.surface,
    outline: COLORS.light.border,
  },
};

export const paperDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: COLORS.dark.primary,
    secondary: COLORS.dark.secondary,
    background: COLORS.dark.background,
    surface: COLORS.dark.surface,
    outline: COLORS.dark.border,
  },
};
