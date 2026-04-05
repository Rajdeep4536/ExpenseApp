import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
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
  const [themeMode, setThemeModeState] = useState<ThemeMode>('dark');

  // Load saved theme from AsyncStorage on mount
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('theme_mode');
        if (savedTheme === 'light' || savedTheme === 'dark') {
          setThemeModeState(savedTheme);
        }
      } catch (error) {
        console.warn('Failed to load theme from AsyncStorage:', error);
      }
    };

    loadTheme();
  }, []);

  const toggleTheme = async () => {
    const newMode = themeMode === 'light' ? 'dark' : 'light';
    setThemeModeState(newMode);

    try {
      await AsyncStorage.setItem('theme_mode', newMode);
    } catch (error) {
      console.warn('Failed to save theme to AsyncStorage:', error);
    }
  };

  const setTheme = async (mode: ThemeMode) => {
    setThemeModeState(mode);

    try {
      await AsyncStorage.setItem('theme_mode', mode);
    } catch (error) {
      console.warn('Failed to save theme to AsyncStorage:', error);
    }
  };

  const theme = themeMode === 'dark' ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      <StatusBar
        barStyle={themeMode === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
        translucent={false}
      />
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