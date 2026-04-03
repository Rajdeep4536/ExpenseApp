import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {AppCard} from './AppCard';
import {useTheme} from '../theme/ThemeContext';

type Props = {
  balance: number;
  Icon: React.ComponentType<{color?: string; size?: number}>;
  lastActivity: string;
  members: number;
  name: string;
};

export function GroupCard({balance, Icon, lastActivity, members, name}: Props) {
  const {theme} = useTheme();
  const balanceText =
    balance > 0 ? `+₹${balance.toLocaleString('en-IN')}` : balance < 0 ? `-₹${Math.abs(balance).toLocaleString('en-IN')}` : 'Settled';
  const balanceColor =
    balance > 0
      ? theme.colors.success
      : balance < 0
        ? theme.colors.danger
        : theme.colors.textMuted;

  return (
    <AppCard style={styles.card}>
      <View style={[styles.iconWrap, {backgroundColor: theme.colors.accent}]}>
        <Icon color={theme.colors.accentForeground} size={22} />
      </View>
      <View style={styles.info}>
        <View style={styles.row}>
          <Text style={[styles.name, {color: theme.colors.text}]}>{name}</Text>
          <Text style={[styles.balance, {color: balanceColor}]}>{balanceText}</Text>
        </View>
        <Text style={[styles.members, {color: theme.colors.textMuted}]}>
          {members} members
        </Text>
        <Text numberOfLines={1} style={[styles.activity, {color: theme.colors.textSoft}]}>
          {lastActivity}
        </Text>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 12,
    padding: 16,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: 16,
    height: 48,
    justifyContent: 'center',
    marginRight: 14,
    width: 48,
  },
  info: {
    flex: 1,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
  },
  balance: {
    fontSize: 14,
    fontWeight: '800',
  },
  members: {
    fontSize: 12,
    marginTop: 4,
  },
  activity: {
    fontSize: 12,
    marginTop: 6,
  },
});
