import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { SplashScreen } from '../screens/SplashScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { OnboardingScreen } from '../screens/onboarding/OnboardingScreen';
import { AppNavigator } from './AppNavigator';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { useTheme } from '../theme/ThemeContext';

type AppState = 'splash' | 'onboarding' | 'auth' | 'app';

/**
 * Inner navigation component that uses auth context
 */
type AuthScreen = 'login' | 'forgotPassword';

function NavigationContent() {
  const [appState, setAppState] = useState<AppState>('splash');
  const [authScreen, setAuthScreen] = useState<AuthScreen>('login');
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean | null>(null);
  /** True after SplashScreen minimum display time (timer) — never skip splash for logged-in users */
  const [splashMinElapsed, setSplashMinElapsed] = useState(false);
  const splashFinishOnceRef = useRef(false);
  const prevAppStateRef = useRef<AppState>(appState);
  const { user, loading } = useAuth();
  const { theme } = useTheme();

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const completed = await AsyncStorage.getItem('onboardingCompleted');
        setOnboardingCompleted(completed === 'true');
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        setOnboardingCompleted(false);
      }
    };
    checkOnboardingStatus();
  }, []);

  const handleSplashFinish = useCallback(() => {
    if (splashFinishOnceRef.current) {
      return;
    }
    splashFinishOnceRef.current = true;
    setSplashMinElapsed(true);
  }, []);

  /**
   * Leave splash only after:
   * - branding timer finished, AND
   * - auth resolved, AND
   * - onboarding flag loaded from storage
   * So the splash is never replaced in the same frame as "Fetching your data" without a proper beat.
   */
  useEffect(() => {
    if (appState !== 'splash') {
      return;
    }
    if (!splashMinElapsed || loading || onboardingCompleted === null) {
      return;
    }

    if (user) {
      setAppState('app');
      return;
    }
    if (!onboardingCompleted) {
      setAppState('onboarding');
      return;
    }
    setAppState('auth');
  }, [appState, splashMinElapsed, loading, onboardingCompleted, user]);

  /** Logged out while inside the app → login (not splash) */
  useEffect(() => {
    if (loading || onboardingCompleted === null) {
      return;
    }
    if (appState === 'app' && !user) {
      setAppState('auth');
    }
  }, [appState, user, loading, onboardingCompleted]);

  useEffect(() => {
    if (appState === 'auth' && prevAppStateRef.current !== 'auth') {
      setAuthScreen('login');
    }
    prevAppStateRef.current = appState;
  }, [appState]);

  const handleOnboardingComplete = async () => {
    try {
      await AsyncStorage.setItem('onboardingCompleted', 'true');
      setOnboardingCompleted(true);
    } catch (error) {
      console.error('Error saving onboarding status:', error);
    }
    setAppState('auth');
  };

  return (
    <NavigationContainer>
      {appState === 'splash' && <SplashScreen onFinish={handleSplashFinish} />}

      {appState === 'onboarding' && (
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      )}

      {appState === 'auth' && (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
          {authScreen === 'login' ? (
            <LoginScreen
              onAuthSuccess={() => {}}
              onBack={() => setAppState('onboarding')}
              onForgotPassword={() => setAuthScreen('forgotPassword')}
            />
          ) : (
            <ForgotPasswordScreen onBackToLogin={() => setAuthScreen('login')} />
          )}
        </View>
      )}

      {appState === 'app' && <AppNavigator />}
    </NavigationContainer>
  );
}

/**
 * Root navigator wrapped with AuthProvider
 */
export function RootNavigator() {
  return (
    <AuthProvider>
      <NavigationContent />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
