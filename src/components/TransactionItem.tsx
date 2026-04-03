import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {AppCard} from './AppCard';
import {colors} from '../theme/colors';
import {formatCurrency} from '../utils/currency';

type Props = {
  amount: number;
  Icon: React.ComponentType<{color?: string; size?: number}>;
  name: string;
  time: string;
};

export function TransactionItem({amount, Icon, name, time}: Props) {
  return (
    <AppCard style={styles.card}>
      <View style={styles.iconWrap}>
        <Icon color={colors.accentForeground} size={18} />
      </View>
      <View style={styles.info}>
        <Text numberOfLines={1} style={styles.name}>
          {name}
        </Text>
        <Text style={styles.time}>{time}</Text>
      </View>
      <Text style={styles.amount}>{formatCurrency(amount)}</Text>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 10,
    padding: 12,
  },
  iconWrap: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: 14,
    height: 42,
    justifyContent: 'center',
    marginRight: 12,
    width: 42,
  },
  info: {
    flex: 1,
  },
  name: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  time: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 3,
  },
  amount: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: '700',
  },
});
