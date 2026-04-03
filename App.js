import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { colors } from './src/theme/colors';

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar
        backgroundColor={colors.background}
        barStyle="dark-content"
      />
      <RootNavigator />
    </SafeAreaProvider>
  );
}

export default App;
