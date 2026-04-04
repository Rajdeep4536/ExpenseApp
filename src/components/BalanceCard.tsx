import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { formatCurrency } from '../utils/currency';
import { radius, shadows, spacing } from '../theme/theme';

type Props = {
  amount?: number;
  badgeText?: string;
};

export function BalanceCard({ amount = 0, badgeText = 'No change vs last month' }: Props) {
  const { theme } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.primary }, shadows.floating]}>
      <View style={styles.orbLarge} />
      <View style={styles.orbSmall} />
      <View style={styles.content}>
        <Text style={styles.label}>Total Spent This Month</Text>
        <Text style={styles.amount}>{formatCurrency(amount)}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badgeText}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    marginTop: spacing.sm,
    overflow: 'hidden',
    padding: spacing.xl,
    position: 'relative',
  },
  content: {
    position: 'relative',
    zIndex: 1,
  },
  orbLarge: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 64,
    height: 128,
    position: 'absolute',
    right: -32,
    top: -36,
    width: 128,
  },
  orbSmall: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 48,
    bottom: -20,
    height: 96,
    left: -20,
    position: 'absolute',
    width: 96,
  },
  label: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '500',
  },
  amount: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.pill,
    marginTop: spacing.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
