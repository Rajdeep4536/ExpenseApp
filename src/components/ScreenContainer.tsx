import React, { PropsWithChildren, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { OfflineBanner } from './OfflineBanner';

type Props = PropsWithChildren<{
  contentStyle?: ViewStyle;
  scrollViewRef?: React.RefObject<ScrollView | null>;
}>;

export function ScreenContainer({ children, contentStyle, scrollViewRef }: Props) {
  const { theme } = useTheme();
  const internalScrollRef = useRef<ScrollView>(null);
  const scrollRef = scrollViewRef || internalScrollRef;

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <OfflineBanner />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 20}
        style={styles.flex}>
        <ScrollView
          ref={scrollRef}
          bounces={false}
          contentContainerStyle={[styles.content, contentStyle]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingTop: 12,
    paddingBottom: 120,
    paddingHorizontal: 20,
  },
});
