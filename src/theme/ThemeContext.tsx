import React, { createContext, useContext, useState, ReactNode } from 'react';
import { colors } from './colors';

export type ThemeMode = 'light' | 'dark';

export interface Theme {
  mode: ThemeMode;
  colors: {
    background: string;
    surface: string;
    surfaceAlt: string;
    border: string;
    text: string;
    textMuted: string;
    textSoft: string;
    primary: string;
    primaryLight: string;
    accent: string;
    accentForeground: string;
    success: string;
    successLight: string;
    danger: string;
    dangerLight: string;
    warning: string;
    warningLight: string;
    chart1: string;
    chart2: string;
    chart3: string;
    chart4: string;
    chart5: string;
    gradient1Start: string;
    gradient1End: string;
    gradient2Start: string;
    gradient2End: string;
    shadow: string;
    overlay: string;
  };
}

const lightTheme: Theme = {
  mode: 'light',
  colors: {
    background: colors.background,
    surface: colors.surface,
    surfaceAlt: colors.surfaceAlt,
    border: colors.border,
    text: colors.text,
    textMuted: colors.textMuted,
    textSoft: colors.textSoft,
    primary: colors.primary,
    primaryLight: colors.primaryLight,
    accent: colors.accent,
    accentForeground: colors.accentForeground,
    success: colors.success,
    successLight: colors.successLight,
    danger: colors.danger,
    dangerLight: colors.dangerLight,
    warning: colors.warning,
    warningLight: colors.warningLight,
    chart1: colors.chart1,
    chart2: colors.chart2,
    chart3: colors.chart3,
    chart4: colors.chart4,
    chart5: colors.chart5,
    gradient1Start: colors.gradient1Start,
    gradient1End: colors.gradient1End,
    gradient2Start: colors.gradient2Start,
    gradient2End: colors.gradient2End,
    shadow: colors.shadow,
    overlay: colors.overlayLight,
  },
};

const darkTheme: Theme = {
  mode: 'dark',
  colors: {
    background: colors.backgroundDark,
    surface: colors.surfaceDark,
    surfaceAlt: colors.surfaceAltDark,
    border: colors.borderDark,
    text: colors.textDark,
    textMuted: colors.textMutedDark,
    textSoft: colors.textSoftDark,
    primary: colors.primaryDark,
    primaryLight: colors.primaryLightDark,
    accent: colors.surfaceAltDark,
    accentForeground: colors.textDark,
    success: colors.success,
    successLight: colors.successLight,
    danger: colors.danger,
    dangerLight: colors.dangerLight,
    warning: colors.warning,
    warningLight: colors.warningLight,
    chart1: colors.chart1,
    chart2: colors.chart2,
    chart3: colors.chart3,
    chart4: colors.chart4,
    chart5: colors.chart5,
    gradient1Start: colors.gradient1Start,
    gradient1End: colors.gradient1End,
    gradient2Start: colors.gradient2Start,
    gradient2End: colors.gradient2End,
    shadow: colors.shadowDark,
    overlay: colors.overlayDark,
  },
};

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>('light');

  const theme = themeMode === 'dark' ? darkTheme : lightTheme;

  const toggleTheme = () => {
    setThemeModeState(prev => prev === 'light' ? 'dark' : 'light');
  };

  const setTheme = (mode: ThemeMode) => {
    setThemeModeState(mode);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}