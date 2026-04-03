import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Svg, {Circle} from 'react-native-svg';
import {colors} from '../theme/colors';

type Item = {
  color: string;
  name: string;
  percentage: number;
};

type Props = {
  data: Item[];
};

const SIZE = 104;
const STROKE = 14;
const RADIUS = 35;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function DonutChart({data}: Props) {
  let offset = 0;

  return (
    <View style={styles.wrapper}>
      <View style={styles.chartWrap}>
        <Svg height={SIZE} width={SIZE} viewBox="0 0 100 100">
          <Circle cx="50" cy="50" fill="none" r={RADIUS} stroke={colors.border} strokeWidth={STROKE} />
          {data.map(item => {
            const strokeDasharray = `${(item.percentage / 100) * CIRCUMFERENCE} ${CIRCUMFERENCE}`;
            const dashOffset = -((offset / 100) * CIRCUMFERENCE);
            offset += item.percentage;

            return (
              <Circle
                key={item.name}
                cx="50"
                cy="50"
                fill="none"
                origin="50, 50"
                r={RADIUS}
                rotation="-90"
                stroke={item.color}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={dashOffset}
                strokeWidth={STROKE}
              />
            );
          })}
        </Svg>
        <View style={styles.center}>
          <Text style={styles.total}>₹12.4k</Text>
          <Text style={styles.totalLabel}>Total</Text>
        </View>
      </View>
      <View style={styles.legend}>
        {data.map(item => (
          <View key={item.name} style={styles.legendRow}>
            <View style={[styles.dot, {backgroundColor: item.color}]} />
            <Text style={styles.legendName}>{item.name}</Text>
            <Text style={styles.legendValue}>{item.percentage}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
  },
  chartWrap: {
    alignItems: 'center',
    height: SIZE,
    justifyContent: 'center',
    width: SIZE,
  },
  center: {
    alignItems: 'center',
    position: 'absolute',
  },
  total: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  totalLabel: {
    color: colors.textMuted,
    fontSize: 9,
    marginTop: 2,
  },
  legend: {
    flex: 1,
    gap: 7,
  },
  legendRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  dot: {
    borderRadius: 999,
    height: 10,
    marginRight: 8,
    width: 10,
  },
  legendName: {
    color: colors.textMuted,
    flex: 1,
    fontSize: 11,
  },
  legendValue: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
});
