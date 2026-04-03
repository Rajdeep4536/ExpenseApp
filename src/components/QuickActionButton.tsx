import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {PressableScale} from './PressableScale';
import {useTheme} from '../theme/ThemeContext';
import {radius, shadows} from '../theme/theme';

type Props = {
  Icon: React.ComponentType<{color?: string; size?: number}>;
  label: string;
  primary?: boolean;
  onPress?: () => void;
};

export function QuickActionButton({Icon, label, onPress, primary}: Props) {
  const {theme} = useTheme();

  return (
    <PressableScale onPress={onPress} scaleTo={0.95} style={styles.flex}>
      <View
        style={[
          styles.button,
          primary
            ? [{backgroundColor: theme.colors.primary}, shadows.card]
            : {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderWidth: 1,
              },
        ]}>
        <Icon
          color={primary ? theme.colors.surface : theme.colors.accentForeground}
          size={16}
        />
        <Text
          style={[
            styles.label,
            {color: primary ? theme.colors.surface : theme.colors.text},
          ]}>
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
    paddingVertical: 13,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});
