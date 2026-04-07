import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {AnimatedButton} from './AnimatedButton';
import {useTheme} from '../theme/ThemeContext';
import {radius, shadows} from '../theme/theme';

type Props = {
  disabled?: boolean;
  icon?: React.ReactNode;
  label: string;
  onPress: () => void;
  success?: boolean;
  labelColor?: string;
};

export function PrimaryButton({
  disabled,
  icon,
  label,
  onPress,
  success,
  labelColor,
}: Props) {
  const {theme} = useTheme();

  return (
    <AnimatedButton disabled={disabled} onPress={onPress} scaleTo={0.97}>
      <View
        style={[
          styles.button,
          {
            backgroundColor: success
              ? theme.colors.success
              : disabled
                ? theme.colors.surfaceAlt
                : theme.colors.primary,
          },
          !disabled && !success ? shadows.card : null,
        ]}>
        {icon ? <View style={styles.icon}>{icon}</View> : null}
        <Text
          style={[
            styles.label,
            {color: disabled ? theme.colors.textMuted : labelColor ?? theme.colors.surface},
          ]}>
          {label}
        </Text>
      </View>
    </AnimatedButton>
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
  icon: {
    marginRight: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
});
