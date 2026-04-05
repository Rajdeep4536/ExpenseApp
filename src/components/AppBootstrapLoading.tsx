import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const SCREEN_W = Dimensions.get('window').width;
import { WalletIcon } from './icons/AppIcons';
import { useTheme } from '../theme/ThemeContext';
import { radius, shadows, spacing } from '../theme/theme';

export type BootstrapPhase = 'profile' | 'expenses' | 'almost';

type Props = {
  phase: BootstrapPhase;
};

const PHASE_COPY: Record<BootstrapPhase, { title: string; subtitle: string }> = {
  profile: {
    title: 'Setting up your profile',
    subtitle: 'Loading account preferences and budget defaults.',
  },
  expenses: {
    title: 'Syncing your spending',
    subtitle: 'Connecting to the cloud and loading transactions.',
  },
  almost: {
    title: 'Opening your dashboard',
    subtitle: 'Applying the finishing touches.',
  },
};

const ROTATING_TIPS = [
  'Your data is encrypted in transit.',
  'Hang tight — this is faster next time.',
  'Syncing safely with Firebase.',
];

/**
 * Full-screen gate with motion + phase copy so loading never feels “frozen”.
 */
export function AppBootstrapLoading({ phase }: Props) {
  const { theme } = useTheme();
  const { title, subtitle } = PHASE_COPY[phase];

  const barAnim = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0.4)).current;
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(barAnim, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(barAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [barAnim]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.4,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  useEffect(() => {
    const id = setInterval(() => {
      setTipIndex(i => (i + 1) % ROTATING_TIPS.length);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  const barTranslate = barAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCREEN_W * 0.4, SCREEN_W * 1.05],
  });

  const skeletonOpacity = pulse.interpolate({
    inputRange: [0.4, 1],
    outputRange: [0.35, 0.85],
  });

  const tip = useMemo(() => ROTATING_TIPS[tipIndex], [tipIndex]);

  return (
    <View
      accessibilityState={{ busy: true }}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
      importantForAccessibility="yes">
      <View style={[styles.progressTrack, { backgroundColor: theme.colors.surfaceAlt }]}>
        <Animated.View
          style={[
            styles.progressFill,
            {
              backgroundColor: theme.colors.primary,
              transform: [{ translateX: barTranslate }],
            },
          ]}
        />
      </View>

      <View style={styles.center}>
        <View style={[styles.iconWrap, { backgroundColor: `${theme.colors.primary}18` }]}>
          <WalletIcon color={theme.colors.primary} size={36} />
        </View>

        <ActivityIndicator color={theme.colors.primary} size="large" style={styles.spinner} />

        <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>{subtitle}</Text>

        <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, shadows.card]}>
          <Animated.View style={[styles.skelRow, { backgroundColor: theme.colors.surfaceAlt, opacity: skeletonOpacity }]} />
          <Animated.View
            style={[
              styles.skelRow,
              styles.skelRowMid,
              { backgroundColor: theme.colors.surfaceAlt, opacity: skeletonOpacity },
            ]}
          />
          <Animated.View style={[styles.skelRow, styles.skelRowShort, { backgroundColor: theme.colors.surfaceAlt, opacity: skeletonOpacity }]} />
        </View>

        <Text style={[styles.tip, { color: theme.colors.textSoft }]}>{tip}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  progressTrack: {
    height: 3,
    overflow: 'hidden',
    width: '100%',
  },
  progressFill: {
    borderRadius: 2,
    height: 3,
    width: SCREEN_W * 0.38,
  },
  center: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: radius.xl,
    height: 72,
    justifyContent: 'center',
    marginBottom: spacing.md,
    width: 72,
  },
  spinner: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 21,
    marginTop: spacing.sm,
    maxWidth: 300,
    textAlign: 'center',
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    marginTop: spacing.xxl,
    maxWidth: 320,
    padding: spacing.lg,
    width: '100%',
  },
  skelRow: {
    borderRadius: radius.sm,
    height: 12,
    width: '100%',
  },
  skelRowMid: {
    marginTop: spacing.md,
    width: '78%',
  },
  skelRowShort: {
    marginTop: spacing.md,
    width: '52%',
  },
  tip: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: spacing.xxl,
    textAlign: 'center',
  },
});
