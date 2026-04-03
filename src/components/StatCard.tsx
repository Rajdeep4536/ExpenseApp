import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {AppCard} from './AppCard';
import {colors} from '../theme/colors';

type Props = {
  label: string;
  tone?: 'danger' | 'success' | 'default';
  value: string;
};

export function StatCard({label, tone = 'default', value}: Props) {
  return (
    <AppCard style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text
        style={[
          styles.value,
          tone === 'danger'
            ? styles.danger
            : tone === 'success'
              ? styles.success
              : null,
        ]}>
        {value}
      </Text>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 16,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
  },
  value: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    marginTop: 6,
  },
  danger: {
    color: colors.danger,
  },
  success: {
    color: colors.success,
  },
});
