import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { spacing, radius } from '../theme/theme';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <View style={styles.content}>
        <Text style={[styles.label, { color: theme.colors.text }]}>Appearance</Text>
        <Text style={[styles.description, { color: theme.colors.textMuted }]}>
          Light or dark theme — saved on this device
        </Text>
      </View>
      <TouchableOpacity
        style={[styles.toggle, { backgroundColor: theme.mode === 'dark' ? theme.colors.primary : theme.colors.border }]}
        onPress={toggleTheme}
        activeOpacity={0.8}
      >
        <View
          style={[
            styles.toggleThumb,
            {
              backgroundColor: theme.colors.surface,
              transform: [{ translateX: theme.mode === 'dark' ? 20 : 0 }],
            },
          ]}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  content: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
});
