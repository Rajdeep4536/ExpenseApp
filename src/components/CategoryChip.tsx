import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {PressableScale} from './PressableScale';
import {useTheme} from '../theme/ThemeContext';
import {radius, spacing} from '../theme/theme';
import {TrashIcon} from './icons/AppIcons';

type Props = {
  Icon: React.ComponentType<{color?: string; size?: number}>;
  color: string;
  isSelected: boolean;
  isCustom?: boolean;
  label: string;
  onPress: () => void;
  onLongPress?: () => void;
  onPressDelete?: () => void;
};

export function CategoryChip({
  Icon,
  color,
  isSelected,
  isCustom = false,
  label,
  onPress,
  onLongPress,
  onPressDelete,
}: Props) {
  const {theme} = useTheme();
  const isDark = theme.mode === 'dark';
  const deleteBadgeBackground = isSelected
    ? 'rgba(255,255,255,0.22)'
    : isDark
      ? 'rgba(212,9,36,0.22)'
      : theme.colors.surface;
  const deleteBadgeBorder = isSelected
    ? 'rgba(255,255,255,0.35)'
    : isDark
      ? 'rgba(212,9,36,0.55)'
      : theme.colors.border;
  const deleteIconColor = isSelected ? '#FFFFFF' : theme.colors.danger;

  return (
    <PressableScale onLongPress={onLongPress} onPress={onPress} scaleTo={0.94} style={styles.wrapper}>
      <View
        style={[
          styles.container,
          isSelected
            ? {
                backgroundColor: theme.colors.primary,
                borderWidth: 2,
                borderColor: theme.colors.primary,
              }
            : {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderWidth: 1,
              },
        ]}>
        {isCustom && onPressDelete ? (
          <Pressable
            hitSlop={10}
            onPress={onPressDelete}
            style={[
              styles.deleteBadge,
              {
                backgroundColor: deleteBadgeBackground,
                borderColor: deleteBadgeBorder,
              },
            ]}>
            <TrashIcon color={deleteIconColor} size={13} />
          </Pressable>
        ) : null}
        <View
          style={[
            styles.iconWrap,
            {backgroundColor: color},
          ]}>
          <Icon color="#FFFFFF" size={16} />
        </View>
        <Text
          style={[
            styles.label,
            {color: isSelected ? '#FFFFFF' : theme.colors.text},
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
    position: 'relative',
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
  deleteBadge: {
    alignItems: 'center',
    borderRadius: 11,
    borderWidth: 1,
    elevation: 1,
    height: 22,
    justifyContent: 'center',
    position: 'absolute',
    right: 8,
    top: 8,
    width: 22,
    zIndex: 2,
  },
});
