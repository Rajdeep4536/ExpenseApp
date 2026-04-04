import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/theme';

type Props = {
  description: string;
  disabled?: boolean;
  label: string;
  onValueChange: (value: boolean) => void;
  value: boolean;
};

export function ToggleSwitch({
  description,
  disabled,
  label,
  onValueChange,
  value,
}: Props) {
  const { theme } = useTheme();

  return (
    <View style={styles.row}>
      <View style={styles.content}>
        <Text style={[styles.label, { color: theme.colors.text }]}>{label}</Text>
        <Text style={[styles.description, { color: theme.colors.textMuted }]}>{description}</Text>
      </View>
      <Switch
        disabled={disabled}
        onValueChange={onValueChange}
        thumbColor={value ? '#FFFFFF' : '#CBD5E1'}
        trackColor={{
          false: theme.colors.surfaceAlt,
          true: theme.colors.primary,
        }}
        value={value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    marginRight: spacing.md,
  },
  description: {
    fontSize: 12,
    marginTop: spacing.xs,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
});
