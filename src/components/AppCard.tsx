import React from 'react';
import {StyleProp, StyleSheet, View, ViewProps, ViewStyle} from 'react-native';
import {useTheme} from '../theme/ThemeContext';
import {radius, shadows} from '../theme/theme';

type Props = ViewProps & {
  elevated?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AppCard({children, elevated = true, style, ...rest}: Props) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
        elevated && shadows.card,
        style,
      ]}
      {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 20,
  },
});
