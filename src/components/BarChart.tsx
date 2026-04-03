import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {colors} from '../theme/colors';
import {radius} from '../theme/theme';

type Item = {
  amount: number;
  month: string;
};

type Props = {
  data: Item[];
};

export function BarChart({data}: Props) {
  const max = Math.max(...data.map(item => item.amount));

  return (
    <View style={styles.row}>
      {data.map((item, index) => (
        <View key={item.month} style={styles.item}>
          <View
            style={[
              styles.bar,
              {
                backgroundColor:
                  index === data.length - 1 ? colors.primary : colors.accent,
                height: `${(item.amount / max) * 100}%`,
              },
            ]}
          />
          <Text style={styles.label}>{item.month}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 10,
    height: 120,
  },
  item: {
    alignItems: 'center',
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
  },
  bar: {
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.sm,
    width: '100%',
  },
  label: {
    color: colors.textMuted,
    fontSize: 10,
    marginTop: 8,
  },
});
