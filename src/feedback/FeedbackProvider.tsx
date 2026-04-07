import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';

type ToastType = 'success' | 'error' | 'info';

type ToastItem = {
  id: number;
  type: ToastType;
  message: string;
};

type FeedbackContextValue = {
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showInfo: (message: string) => void;
};

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

const TOAST_DURATION_MS = 2400;

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const queueRef = useRef<ToastItem[]>([]);
  const showingRef = useRef(false);
  const idRef = useRef(1);

  const [current, setCurrent] = useState<ToastItem | null>(null);
  const translateY = useRef(new Animated.Value(-20)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const pumpQueue = useCallback(() => {
    if (showingRef.current) {
      return;
    }
    const next = queueRef.current.shift();
    if (!next) {
      return;
    }

    showingRef.current = true;
    setCurrent(next);
    translateY.setValue(-20);
    opacity.setValue(0);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0,
            duration: 180,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: -8,
            duration: 180,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
        ]).start(() => {
          setCurrent(null);
          showingRef.current = false;
          pumpQueue();
        });
      }, TOAST_DURATION_MS);
    });
  }, [opacity, translateY]);

  const enqueue = useCallback((type: ToastType, message: string) => {
    if (!message.trim()) {
      return;
    }
    queueRef.current.push({
      id: idRef.current++,
      type,
      message: message.trim(),
    });
    pumpQueue();
  }, [pumpQueue]);

  const ctx = useMemo<FeedbackContextValue>(() => ({
    showSuccess: (message: string) => enqueue('success', message),
    showError: (message: string) => enqueue('error', message),
    showInfo: (message: string) => enqueue('info', message),
  }), [enqueue]);

  const accentColor =
    current?.type === 'success'
      ? theme.colors.success
      : current?.type === 'error'
        ? theme.colors.danger
        : theme.colors.primary;

  return (
    <FeedbackContext.Provider value={ctx}>
      {children}
      {current ? (
        <View pointerEvents="none" style={styles.host}>
          <Animated.View
            style={[
              styles.toast,
              {
                marginTop: Math.max(8, insets.top + 6),
                backgroundColor: '#161A22',
                borderColor: 'rgba(255,255,255,0.12)',
                transform: [{ translateY }],
                opacity,
              },
            ]}>
            <View style={[styles.accent, { backgroundColor: accentColor }]} />
            <Text style={styles.message}>{current.message}</Text>
          </Animated.View>
        </View>
      ) : null}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error('useFeedback must be used inside FeedbackProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  host: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 9999,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  toast: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOpacity: 0.24,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  accent: {
    width: 4,
    alignSelf: 'stretch',
  },
  message: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    paddingVertical: 12,
    paddingHorizontal: 12,
    flex: 1,
  },
});
