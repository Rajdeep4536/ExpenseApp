import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import { formatCurrency } from '../utils/currency';

type Item = {
  amount: number;
  color: string;
  name: string;
  percentage: number;
};

type Props = {
  data: Item[];
  totalAmount?: number;
};

const SIZE = 104;
const STROKE = 14;
const RADIUS = 35;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const LEGEND_MAX_HEIGHT = 220;

export function DonutChart({ data, totalAmount = 0 }: Props) {
  const { theme } = useTheme();

  const chartTotal = useMemo(() => {
    if (totalAmount > 0) {
      return totalAmount;
    }
    const sum = data.reduce((acc, item) => acc + Math.max(item.amount, 0), 0);
    return sum;
  }, [data, totalAmount]);

  const segments = useMemo(() => {
    if (chartTotal <= 0 || data.length === 0) {
      return [];
    }

    let spent = 0;
    return data.map(item => {
      const amount = Math.max(item.amount, 0);
      const arcLength = (amount / chartTotal) * CIRCUMFERENCE;
      const dashOffset = -(spent / chartTotal) * CIRCUMFERENCE;
      spent += amount;
      return {
        arcLength,
        color: item.color,
        dashOffset,
        key: item.name,
      };
    });
  }, [chartTotal, data]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.chartColumn}>
        <View style={styles.chartWrap}>
          <Svg height={SIZE} width={SIZE} viewBox="0 0 100 100">
            <Circle
              cx="50"
              cy="50"
              fill="none"
              r={RADIUS}
              stroke={theme.colors.border}
              strokeWidth={STROKE}
            />
            {segments.map(segment => (
              <Circle
                key={segment.key}
                cx="50"
                cy="50"
                fill="none"
                origin="50, 50"
                r={RADIUS}
                rotation="-90"
                stroke={segment.color}
                strokeDasharray={`${segment.arcLength} ${CIRCUMFERENCE}`}
                strokeDashoffset={segment.dashOffset}
                strokeWidth={STROKE}
              />
            ))}
          </Svg>
          <View style={styles.center} pointerEvents="none">
            <Text style={[styles.total, { color: theme.colors.text }]} numberOfLines={1}>
              {formatCurrency(chartTotal)}
            </Text>
            <Text style={[styles.totalLabel, { color: theme.colors.textMuted }]}>Total</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.legendScroll}
        contentContainerStyle={styles.legendContent}
        nestedScrollEnabled
        showsVerticalScrollIndicator={data.length > 6}>
        {data.map(item => (
          <View key={item.name} style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: item.color }]} />
            <Text
              style={[styles.legendName, { color: theme.colors.text }]}
              numberOfLines={2}>
              {item.name}
            </Text>
            <Text style={[styles.legendValue, { color: theme.colors.textMuted }]}>
              {item.percentage}%
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  chartColumn: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    minWidth: SIZE,
  },
  chartWrap: {
    alignItems: 'center',
    height: SIZE,
    justifyContent: 'center',
    width: SIZE,
  },
  center: {
    alignItems: 'center',
    maxWidth: SIZE - 24,
    position: 'absolute',
  },
  total: {
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  totalLabel: {
    fontSize: 9,
    marginTop: 2,
    textAlign: 'center',
  },
  legendScroll: {
    flexGrow: 1,
    flexShrink: 1,
    maxHeight: LEGEND_MAX_HEIGHT,
    minWidth: 120,
  },
  legendContent: {
    flexGrow: 1,
    gap: 8,
    paddingRight: 4,
  },
  legendRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    borderRadius: 999,
    height: 10,
    width: 10,
  },
  legendName: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
  },
  legendValue: {
    fontSize: 12,
    fontWeight: '700',
    minWidth: 36,
    textAlign: 'right',
  },
});
