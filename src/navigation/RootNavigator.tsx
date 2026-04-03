import React, {useState} from 'react';
import {View, StyleSheet} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {SplashScreen} from '../screens/SplashScreen';
import {PhoneAuthScreen} from '../screens/auth/PhoneAuthScreen';
import {OTPScreen} from '../screens/auth/OTPScreen';
import {OnboardingScreen} from '../screens/onboarding/OnboardingScreen';
import {AppNavigator} from './AppNavigator';
import {colors} from '../theme/colors';

type AppState = 'splash' | 'auth' | 'onboarding' | 'app';

export function RootNavigator() {
  const [appState, setAppState] = useState<AppState>('splash');
  const [phoneNumber, setPhoneNumber] = useState('');

  const handleSplashFinish = () => {
    setAppState('auth');
  };

  const handlePhoneSubmit = (phone: string) => {
    setPhoneNumber(phone);
  };

  const handleOTPVerify = () => {
    setAppState('onboarding');
  };

  const handleOnboardingComplete = () => {
    setAppState('app');
  };

  const handleAuthBack = () => {
    setAppState('auth');
  };

  if (appState === 'splash') {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  if (appState === 'auth') {
    return (
      <NavigationContainer>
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
      </NavigationContainer>
    );
  }

  if (appState === 'onboarding') {
    return (
      <NavigationContainer>
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      </NavigationContainer>
    );
  }

  // App state - AppNavigator has its own NavigationContainer
  return <AppNavigator />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
