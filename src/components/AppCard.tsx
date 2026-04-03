import React from 'react';
import {StyleProp, StyleSheet, View, ViewProps, ViewStyle} from 'react-native';
import {colors} from '../theme/colors';
import {radius, shadows} from '../theme/theme';

type Props = ViewProps & {
  elevated?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AppCard({children, elevated = true, style, ...rest}: Props) {
  return (
    <View style={[styles.card, elevated && shadows.card, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
});
