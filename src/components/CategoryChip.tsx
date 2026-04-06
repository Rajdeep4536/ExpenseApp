import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {PressableScale} from './PressableScale';
import {useTheme} from '../theme/ThemeContext';
import {radius, spacing} from '../theme/theme';

type Props = {
  Icon: React.ComponentType<{color?: string; size?: number}>;
  color: string;
  isSelected: boolean;
  label: string;
  onPress: () => void;
};

export function CategoryChip({
  Icon,
  color,
  isSelected,
  label,
  onPress,
}: Props) {
  const {theme} = useTheme();

  return (
    <PressableScale onPress={onPress} scaleTo={0.94} style={styles.wrapper}>
      <View
        style={[
          styles.container,
          isSelected
            ? {
                backgroundColor: theme.colors.primary,
                borderWidth: 2,
                borderColor: theme.colors.primaryLight,
              }
            : {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderWidth: 1,
              },
        ]}>
        <View
          style={[
            styles.iconWrap,
            {backgroundColor: isSelected ? theme.colors.surface : color},
          ]}>
          <Icon color={isSelected ? theme.colors.primary : "#FFFFFF"} size={16} />
        </View>
        <Text
          style={[
            styles.label,
            {color: isSelected ? theme.colors.surface : theme.colors.text},
          ]}>
          {label}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '47%',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  container: {
    alignItems: 'center',
    borderRadius: radius.md,
    minHeight: 96,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: 10,
    height: 32,
    justifyContent: 'center',
    marginBottom: 8,
    width: 32,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});
