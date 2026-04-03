import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {PressableScale} from './PressableScale';
import {colors} from '../theme/colors';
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
  return (
    <PressableScale onPress={onPress} scaleTo={0.94} style={styles.wrapper}>
      <View style={[styles.container, isSelected ? styles.selected : styles.unselected]}>
        <View
          style={[
            styles.iconWrap,
            {backgroundColor: isSelected ? 'rgba(255,255,255,0.18)' : color},
          ]}>
          <Icon color={colors.surface} size={16} />
        </View>
        <Text style={[styles.label, isSelected ? styles.selectedLabel : styles.unselectedLabel]}>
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
    minHeight: 86,
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  selected: {
    backgroundColor: colors.primary,
  },
  unselected: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: radius.sm,
    height: 34,
    justifyContent: 'center',
    marginBottom: 8,
    width: 34,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  selectedLabel: {
    color: colors.surface,
  },
  unselectedLabel: {
    color: colors.text,
  },
});
