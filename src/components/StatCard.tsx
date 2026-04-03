import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {AppCard} from './AppCard';
import {useTheme} from '../theme/ThemeContext';

type Props = {
  label: string;
  tone?: 'danger' | 'success' | 'default';
  value: string;
};

export function StatCard({label, tone = 'default', value}: Props) {
  const {theme} = useTheme();

  return (
    <AppCard style={styles.card}>
      <Text style={[styles.label, {color: theme.colors.textMuted}]}>{label}</Text>
      <Text
        style={[
          styles.value,
          {
            color:
              tone === 'danger'
                ? theme.colors.danger
                : tone === 'success'
                  ? theme.colors.success
                  : theme.colors.text,
          },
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
    fontSize: 12,
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 6,
  },
});
