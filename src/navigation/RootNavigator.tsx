import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SplashScreen } from '../screens/SplashScreen';
import { PhoneAuthScreen } from '../screens/auth/PhoneAuthScreen';
import { OTPScreen } from '../screens/auth/OTPScreen';
import { OnboardingScreen } from '../screens/onboarding/OnboardingScreen';
import { AppNavigator } from './AppNavigator';
import { colors } from '../theme/colors';

type AppState = 'splash' | 'auth' | 'onboarding' | 'app';

export function RootNavigator() {
    const [appState, setAppState] = useState<AppState>('splash');
    const [phoneNumber, setPhoneNumber] = useState('');

    const handleSplashFinish = () => {
        setAppState('onboarding');
    };

    const handleOnboardingComplete = () => {
        setAppState('auth');
    };

    const handlePhoneSubmit = (phone: string) => {
        setPhoneNumber(phone);
    };

    const handleOTPVerify = () => {
        setAppState('app');
    };

    const handleAuthBack = () => {
        setAppState('auth');
    };

    return (
        <NavigationContainer>
            {appState === 'splash' && <SplashScreen onFinish={handleSplashFinish} />}
            
            {appState === 'onboarding' && (
                <OnboardingScreen onComplete={handleOnboardingComplete} />
            )}
            
            {appState === 'auth' && (
                <View style={styles.container}>
                    {phoneNumber ? (
                        <OTPScreen
                            phoneNumber={phoneNumber}
                            onVerify={handleOTPVerify}
                            onBack={handleAuthBack}
                        />
                    ) : (
                        <PhoneAuthScreen onSubmit={handlePhoneSubmit} />
                    )}
                </View>
            )}
            
            {appState === 'app' && <AppNavigator />}
        </NavigationContainer>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
});
