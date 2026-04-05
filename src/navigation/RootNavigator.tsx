import React, { useState, useEffect, useRef } from 'react';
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
    const prevAppStateRef = useRef<AppState>(appState);
    const { user, loading } = useAuth();
    const { theme } = useTheme();

    // Check if onboarding has been completed
    useEffect(() => {
        const checkOnboardingStatus = async () => {
            try {
                const completed = await AsyncStorage.getItem('onboardingCompleted');
                setOnboardingCompleted(completed === 'true');
            } catch (error) {
                console.error('Error checking onboarding status:', error);
                setOnboardingCompleted(false); // Default to showing onboarding if error
            }
        };
        checkOnboardingStatus();
    }, []);

    // Navigate based on auth state and onboarding status
    useEffect(() => {
        if (!loading && onboardingCompleted !== null) {
            if (user) {
                // User is authenticated, show main app
                setAppState('app');
            } else {
                // User is not authenticated
                if (appState === 'splash') {
                    // Initial state, stay on splash
                    setAppState('splash');
                } else if (!onboardingCompleted) {
                    // Onboarding not completed, show onboarding
                    setAppState('onboarding');
                } else {
                    // User logged out while in app, return to auth/login
                    setAppState('auth');
                }
            }
        }
    }, [appState, user, loading, onboardingCompleted]);

    useEffect(() => {
        if (appState === 'auth' && prevAppStateRef.current !== 'auth') {
            setAuthScreen('login');
        }
        prevAppStateRef.current = appState;
    }, [appState]);

    const handleSplashFinish = () => {
        // Check if user has completed onboarding (simplified: show onboarding on first login)
        setAppState('onboarding');
    };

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
                            onAuthSuccess={() => { }}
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
