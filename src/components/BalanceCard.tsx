import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { formatCurrency } from '../utils/currency';
import { EXPENSE_LOAD_FAILED_MESSAGE } from '../utils/expenseFirestoreErrors';
import { radius, shadows, spacing } from '../theme/theme';

type Props = {
  amount?: number;
  badgeText?: string;
  title?: string;
  /** When true, avoids showing ₹0 before Firestore has synced */
  loading?: boolean;
  /** When true, shows a short friendly message (never raw Firebase errors) */
  loadError?: boolean;
};

export function BalanceCard({
  amount = 0,
  badgeText = 'No change vs last month',
  title = 'Total Spent This Month',
  loading = false,
  loadError = false,
}: Props) {
  const { theme } = useTheme();

  const showPlaceholder = loading || loadError;

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.primary }, shadows.floating]}>
      <View style={styles.orbLarge} />
      <View style={styles.orbSmall} />
      <View style={styles.content}>
        <Text style={styles.label}>{title}</Text>
        <Text style={styles.amount}>
          {showPlaceholder ? '—' : formatCurrency(amount)}
        </Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {loadError
              ? EXPENSE_LOAD_FAILED_MESSAGE
              : loading
                ? 'Syncing from cloud…'
                : badgeText}
          </Text>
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
    padding: spacing.lg,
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
    fontSize: 34,
    fontWeight: '800',
    marginTop: spacing.sm,
    letterSpacing: -0.5,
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
