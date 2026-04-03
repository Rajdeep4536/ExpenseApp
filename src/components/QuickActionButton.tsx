import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {PressableScale} from './PressableScale';
import {colors} from '../theme/colors';
import {radius, shadows} from '../theme/theme';

type Props = {
  Icon: React.ComponentType<{color?: string; size?: number}>;
  label: string;
  primary?: boolean;
  onPress?: () => void;
};

export function QuickActionButton({Icon, label, onPress, primary}: Props) {
  return (
    <PressableScale onPress={onPress} scaleTo={0.95} style={styles.flex}>
      <View
        style={[
          styles.button,
          primary ? [styles.primaryButton, shadows.card] : styles.secondaryButton,
        ]}>
        <Icon color={primary ? colors.surface : colors.accentForeground} size={16} />
        <Text style={[styles.label, primary ? styles.primaryLabel : styles.secondaryLabel]}>
          {label}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  button: {
    alignItems: 'center',
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    paddingVertical: 14,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  secondaryButton: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderWidth: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
  primaryLabel: {
    color: colors.surface,
  },
  secondaryLabel: {
    color: colors.text,
  },
});
