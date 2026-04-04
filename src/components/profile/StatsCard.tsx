import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppCard } from '../AppCard';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/theme';

type Props = {
  helper?: string;
  label: string;
  value: string;
};

export function StatsCard({ helper, label, value }: Props) {
  const { theme } = useTheme();

  return (
    <AppCard style={styles.card}>
      <Text style={[styles.label, { color: theme.colors.textMuted }]}>{label}</Text>
      <Text style={[styles.value, { color: theme.colors.text }]} numberOfLines={1}>
        {value}
      </Text>
      <View style={styles.helperWrap}>
        <Text style={[styles.helper, { color: theme.colors.textSoft }]} numberOfLines={1}>
          {helper ?? ' '}
        </Text>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 112,
    padding: spacing.lg,
  },
  helper: {
    fontSize: 12,
  },
  helperWrap: {
    marginTop: 'auto',
    minHeight: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: spacing.md,
  },
});
