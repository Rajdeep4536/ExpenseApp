import React from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { CloseIcon, TrashIcon } from './icons/AppIcons';

type SelectionBarProps = {
  visible: boolean;
  selectedCount: number;
  onDelete: () => void;
  onCancel: () => void;
};

export function SelectionBar({ visible, selectedCount, onDelete, onCancel }: SelectionBarProps) {
  const { theme } = useTheme();
  const progress = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.spring(progress, {
      toValue: visible ? 1 : 0,
      damping: 20,
      stiffness: 180,
      mass: 0.9,
      useNativeDriver: true,
    }).start();
  }, [progress, visible]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-10, 0],
  });

  const opacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surfaceAlt,
          borderColor: theme.colors.border,
          opacity,
          transform: [{ translateY }],
        },
      ]}>
      <View style={styles.content}>
        <Pressable onPress={onCancel} style={styles.iconButton} hitSlop={10}>
          <CloseIcon size={20} color={theme.colors.text} />
        </Pressable>

        <Text style={[styles.countText, { color: theme.colors.text }]}>
          {selectedCount} selected
        </Text>

        <Pressable
          onPress={onDelete}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && selectedCount > 0 && { backgroundColor: `${theme.colors.danger}1F` },
          ]}
          disabled={selectedCount === 0}
          hitSlop={10}
        >
          <TrashIcon
            size={18}
            color={selectedCount > 0 ? theme.colors.danger : theme.colors.textMuted}
          />
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 10,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  iconButton: {
    padding: 8,
    borderRadius: 8,
  },
  countText: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
});