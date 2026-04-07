import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppCard } from '../AppCard';
import { PressableScale } from '../PressableScale';
import { ChevronRightIcon } from '../icons/AppIcons';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/theme';

type IconComponent = React.ComponentType<{ color?: string; size?: number }>;

type Props = {
  description: string;
  Icon: IconComponent;
  label: string;
  onPress: () => void;
  tone?: 'default' | 'danger';
  disabled?: boolean;
};

export function SettingsItem({
  description,
  Icon,
  label,
  onPress,
  tone = 'default',
  disabled = false,
}: Props) {
  const { theme } = useTheme();
  const accentColor = tone === 'danger' ? theme.colors.danger : theme.colors.primary;
  const surfaceColor = tone === 'danger' ? theme.colors.dangerLight : theme.colors.surfaceAlt;

  return (
    <PressableScale disabled={disabled} onPress={onPress} style={styles.wrapper}>
      <AppCard style={styles.card}>
        <View style={[styles.iconWrap, { backgroundColor: surfaceColor, borderColor: theme.colors.border }]}>
          <Icon color={accentColor} size={18} />
        </View>
        <View style={styles.content}>
          <Text style={[styles.label, { color: tone === 'danger' ? theme.colors.danger : theme.colors.text }]}>
            {label}
          </Text>
          <Text style={[styles.description, { color: theme.colors.textMuted }]}>
            {description}
          </Text>
        </View>
        <ChevronRightIcon color={theme.colors.textMuted} size={18} />
      </AppCard>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    padding: spacing.lg,
  },
  content: {
    flex: 1,
    marginLeft: spacing.md,
    marginRight: spacing.sm,
  },
  description: {
    fontSize: 12,
    marginTop: spacing.xs,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  wrapper: {
    marginBottom: spacing.sm,
  },
});
