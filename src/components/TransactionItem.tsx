import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {AnimatedCard} from './AnimatedCard';
import {AppCard} from './AppCard';
import {PressableScale} from './PressableScale';
import {useTheme} from '../theme/ThemeContext';
import {formatCurrency} from '../utils/currency';

type Props = {
  amount: number;
  category?: string;
  Icon: React.ComponentType<{color?: string; size?: number}>;
  index?: number;
  merchantColor?: string;
  name: string;
  onPress?: () => void;
  paymentMethod?: string;
  time: string;
};

export function TransactionItem({
  amount,
  category,
  Icon,
  index = 0,
  merchantColor,
  name,
  onPress,
  paymentMethod,
  time,
}: Props) {
  const {theme} = useTheme();

  return (
    <AnimatedCard delay={index * 70}>
      <PressableScale disabled={!onPress} onPress={onPress ?? (() => {})} scaleTo={0.98}>
        <AppCard style={styles.card}>
          <View
            style={[
              styles.iconWrap,
              {backgroundColor: merchantColor ?? theme.colors.accent},
            ]}>
            <Icon color="#FFFFFF" size={18} />
          </View>
          <View style={styles.info}>
            <Text numberOfLines={1} style={[styles.name, {color: theme.colors.text}]}>
              {name}
            </Text>
            <Text style={[styles.time, {color: theme.colors.textMuted}]}>
              {category ? `${category} • ${paymentMethod ?? 'UPI'}` : time}
            </Text>
            {category ? (
              <Text style={[styles.subtleTime, {color: theme.colors.textSoft}]}>{time}</Text>
            ) : null}
          </View>
          <Text style={[styles.amount, {color: theme.colors.danger}]}>
            {formatCurrency(amount)}
          </Text>
        </AppCard>
      </PressableScale>
    </AnimatedCard>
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
    fontSize: 14,
    fontWeight: '700',
  },
  time: {
    fontSize: 12,
    marginTop: 3,
  },
  subtleTime: {
    fontSize: 11,
    marginTop: 2,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
});
