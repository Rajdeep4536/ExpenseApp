import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {AppCard} from './AppCard';
import {useTheme} from '../theme/ThemeContext';
import {radius} from '../theme/theme';
import {formatCurrency} from '../utils/currency';

type Props = {
  amount: number;
  color: string;
  name: string;
  percentage: number;
};

export function CategoryCard({amount, color, name, percentage}: Props) {
  const {theme} = useTheme();

  return (
    <AppCard style={styles.card}>
      <View style={[styles.badge, {backgroundColor: color}]}>
        <Text style={styles.badgeText}>{percentage}%</Text>
      </View>
      <Text style={[styles.name, {color: theme.colors.textMuted}]}>{name}</Text>
      <Text style={[styles.amount, {color: theme.colors.text}]}>
        {formatCurrency(amount)}
      </Text>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 100,
    maxWidth: '100%',
    padding: 12,
  },
  badge: {
    alignItems: 'center',
    borderRadius: radius.md,
    height: 36,
    justifyContent: 'center',
    marginBottom: 10,
    width: 36,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  name: {
    fontSize: 12,
  },
  amount: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
});
