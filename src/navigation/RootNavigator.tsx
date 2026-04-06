import React, { useState, useEffect, useCallback } from 'react';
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

/**
 * Inner navigation component that uses auth context
 */
type AuthScreen = 'login' | 'forgotPassword';

function NavigationContent() {
  const [authScreen, setAuthScreen] = useState<AuthScreen>('login');
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean | null>(null);
  const [splashMinElapsed, setSplashMinElapsed] = useState(false);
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
    setSplashMinElapsed(true);
  }, []);

  useEffect(() => {
    if (!user) {
      setAuthScreen('login');
    }
  }, [user]);

  const showSplash = !splashMinElapsed || loading || onboardingCompleted === null;
  const showOnboarding = !showSplash && !user && onboardingCompleted === false;
  const showAuth = !showSplash && !user && onboardingCompleted === true;
  const showApp = !showSplash && Boolean(user);

  const handleOnboardingComplete = async () => {
    try {
      await AsyncStorage.setItem('onboardingCompleted', 'true');
      setOnboardingCompleted(true);
    } catch (error) {
      console.error('Error saving onboarding status:', error);
    }
  };

  return (
    <NavigationContainer>
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}

      {showOnboarding && <OnboardingScreen onComplete={handleOnboardingComplete} />}

      {showAuth && (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}> 
          {authScreen === 'login' ? (
            <LoginScreen
              onForgotPassword={() => setAuthScreen('forgotPassword')}
            />
          ) : (
            <ForgotPasswordScreen onBackToLogin={() => setAuthScreen('login')} />
          )}
        </View>
      )}

      {showApp && <AppNavigator />}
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
