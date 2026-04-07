/**
 * Animated "No internet connection" banner.
 *
 * Slides down from the top when offline, collapses back when online.
 * Shows a brief "Back online" confirmation before hiding completely.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useNetwork } from '../context/NetworkContext';
import { useTheme } from '../theme/ThemeContext';
import { WifiOffIcon } from './icons/AppIcons';

const ANIM_DURATION = 280;
const RECONNECTED_DISPLAY_MS = 2200;

export function OfflineBanner() {
  const { isOffline, wasOffline } = useNetwork();
  const { theme } = useTheme();

  // Visual state machine: 'hidden' | 'offline' | 'reconnected'
  const [display, setDisplay] = useState<'hidden' | 'offline' | 'reconnected'>('hidden');
  const slideAnim = useRef(new Animated.Value(0)).current;
  const reconnectedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (reconnectedTimer.current) {
      clearTimeout(reconnectedTimer.current);
      reconnectedTimer.current = null;
    }

    if (isOffline) {
      setDisplay('offline');
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: ANIM_DURATION,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    } else if (display === 'offline' || (wasOffline && display === 'hidden')) {
      // Only show "Back online" if we were actually showing the offline banner
      if (display === 'offline') {
        setDisplay('reconnected');
        reconnectedTimer.current = setTimeout(() => {
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: ANIM_DURATION,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: false,
          }).start(() => {
            setDisplay('hidden');
          });
        }, RECONNECTED_DISPLAY_MS);
      }
    }

    return () => {
      if (reconnectedTimer.current) {
        clearTimeout(reconnectedTimer.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOffline]);

  if (display === 'hidden') {
    return null;
  }

  const isReconnected = display === 'reconnected';
  const bgColor = isReconnected ? theme.colors.success : theme.colors.danger;

  const bannerHeight = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 36],
  });

  const contentOpacity = slideAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: bgColor,
          height: bannerHeight,
        },
      ]}>
      <Animated.View style={[styles.content, { opacity: contentOpacity }]}>
        {isReconnected ? (
          <Text style={styles.text}>Back online</Text>
        ) : (
          <View style={styles.row}>
            <WifiOffIcon color="#FFFFFF" size={14} />
            <Text style={styles.text}>No internet connection</Text>
          </View>
        )}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    width: '100%',
  },
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
