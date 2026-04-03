import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useTheme} from '../theme/ThemeContext';

type Props = {
  title: string;
};

export function SectionHeader({title}: Props) {
  const {theme} = useTheme();

  return (
    <View style={styles.row}>
      <Text style={[styles.title, {color: theme.colors.text}]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginBottom: 14,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
});
