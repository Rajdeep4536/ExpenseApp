import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {AppCard} from './AppCard';
import {colors} from '../theme/colors';
import {radius} from '../theme/theme';
import {formatCurrency} from '../utils/currency';

type Props = {
  amount: number;
  color: string;
  name: string;
  percentage: number;
};

export function CategoryCard({amount, color, name, percentage}: Props) {
  return (
    <AppCard style={styles.card}>
      <View style={[styles.badge, {backgroundColor: color}]}>
        <Text style={styles.badgeText}>{percentage}%</Text>
      </View>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.amount}>{formatCurrency(amount)}</Text>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 12,
  },
  badge: {
    alignItems: 'center',
    borderRadius: radius.sm,
    height: 34,
    justifyContent: 'center',
    marginBottom: 10,
    width: 34,
  },
  badgeText: {
    color: colors.surface,
    fontSize: 11,
    fontWeight: '800',
  },
  name: {
    color: colors.textMuted,
    fontSize: 12,
  },
  amount: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
});
