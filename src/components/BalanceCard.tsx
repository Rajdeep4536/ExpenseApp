import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {colors} from '../theme/colors';
import {radius, shadows} from '../theme/theme';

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
    borderRadius: radius.xl,
    marginTop: 8,
    padding: 20,
  },
  label: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '500',
  },
  amount: {
    color: colors.surface,
    fontSize: 34,
    fontWeight: '800',
    marginTop: 6,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.pill,
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '600',
  },
});
