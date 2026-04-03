import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { radius, shadows, spacing } from '../theme/theme';

export function BalanceCard() {
  return (
    <View style={[styles.card, shadows.floating]}>
      <Text style={styles.label}>Total Spent This Month</Text>
      <Text style={styles.amount}>₹12,450</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>↓ 12% vs last month</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    marginTop: spacing.sm,
    padding: spacing.xl,
    overflow: 'hidden',
  },
  label: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '500',
  },
  amount: {
    color: colors.surface,
    fontSize: 36,
    fontWeight: '700',
    marginTop: spacing.md,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.pill,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  badgeText: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '600',
  },
});
