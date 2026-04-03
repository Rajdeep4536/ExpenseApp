import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {PressableScale} from './PressableScale';
import {useTheme} from '../theme/ThemeContext';
import {radius} from '../theme/theme';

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
            ? {backgroundColor: theme.colors.primary}
            : {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderWidth: 1,
              },
        ]}>
        <View
          style={[
            styles.iconWrap,
            {backgroundColor: isSelected ? 'rgba(255,255,255,0.18)' : color},
          ]}>
          <Icon color="#FFFFFF" size={16} />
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
    width: '23.5%',
  },
  container: {
    alignItems: 'center',
    borderRadius: radius.md,
    minHeight: 84,
    paddingHorizontal: 8,
    paddingVertical: 12,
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
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
});
