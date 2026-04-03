import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {PressableScale} from './PressableScale';
import {colors} from '../theme/colors';
import {radius, shadows} from '../theme/theme';

type Props = {
  disabled?: boolean;
  icon?: React.ReactNode;
  label: string;
  onPress: () => void;
  success?: boolean;
};

export function PrimaryButton({
  disabled,
  icon,
  label,
  onPress,
  success,
}: Props) {
  const buttonStyle = success
    ? styles.success
    : disabled
      ? styles.disabled
      : styles.active;

  return (
    <PressableScale disabled={disabled} onPress={onPress} scaleTo={0.97}>
      <View style={[styles.button, buttonStyle, !disabled && !success ? shadows.card : null]}>
        {icon ? <View style={styles.icon}>{icon}</View> : null}
        <Text style={[styles.label, disabled ? styles.disabledLabel : null]}>{label}</Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: radius.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    minHeight: 56,
  },
  active: {
    backgroundColor: colors.primary,
  },
  disabled: {
    backgroundColor: '#E4E7EC',
  },
  success: {
    backgroundColor: colors.success,
  },
  icon: {
    marginRight: 8,
  },
  label: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '800',
  },
  disabledLabel: {
    color: colors.textMuted,
  },
});
