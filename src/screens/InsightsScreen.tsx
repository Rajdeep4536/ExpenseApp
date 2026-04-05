import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { AppCard } from '../components/AppCard';
import { BarChart } from '../components/BarChart';
import { DonutChart } from '../components/DonutChart';
import { ScreenContainer } from '../components/ScreenContainer';
import { CalendarIcon, TrendingDownIcon, TrendingUpIcon } from '../components/icons/AppIcons';
import { useExpenseStore } from '../store/expenseStore';
import { formatCurrency } from '../utils/currency';
import { spacing, radius } from '../theme/theme';

export function InsightsScreen() {
  const { theme } = useTheme();
  const categoryBreakdown = useExpenseStore(store => store.categoryBreakdown);
  const weeklyData = useExpenseStore(store => store.weeklyData);
  const totalExpenses = useExpenseStore(store => store.totalExpenses);
  const dailyAverage = useExpenseStore(store => store.dailyAverage);
  const monthOverMonthChange = useExpenseStore(store => store.monthOverMonthChange);

  const comparisonLabel = useMemo(() => {
    if (monthOverMonthChange === 0) {
      return '0%';
    }

    return `${monthOverMonthChange > 0 ? '+' : ''}${monthOverMonthChange}%`;
  }, [monthOverMonthChange]);

  const savingsLabel = useMemo(() => {
    if (monthOverMonthChange >= 0) {
      return 'Spending increased this month';
    }

    return `You saved ${formatCurrency(Math.round((Math.abs(monthOverMonthChange) / 100) * totalExpenses))}`;
  }, [monthOverMonthChange, totalExpenses]);

  const insightText = useMemo(() => {
    const top = categoryBreakdown[0];
    if (!top || totalExpenses <= 0) {
      return 'Log a few expenses to get tips tailored to how you actually spend.';
    }
    const share = Math.round((top.amount / totalExpenses) * 100);
    return `${top.name} is your top category at about ${share}% of your recorded spend. Small trims there usually add up the fastest.`;
  }, [categoryBreakdown, totalExpenses]);

  return (
    <ScreenContainer>
      <AnimatedScreen>
        <View style={styles.header}>
          <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Analytics</Text>
          <Text style={[styles.title, { color: theme.colors.text }]}>Spending Insights</Text>
        </View>

        <View style={styles.statsRow}>
          <AppCard style={styles.statCard}>
            <View style={styles.statHead}>
              <TrendingDownIcon color={theme.colors.success} size={16} />
              <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>vs Last Month</Text>
            </View>
            <Text style={[styles.statValue, { color: monthOverMonthChange <= 0 ? theme.colors.success : theme.colors.danger }]}>{comparisonLabel}</Text>
            <Text style={[styles.statHint, { color: theme.colors.textMuted }]}>{savingsLabel}</Text>
          </AppCard>

          <AppCard style={styles.statCard}>
            <View style={styles.statHead}>
              <CalendarIcon color={theme.colors.primary} size={16} />
              <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>Daily Average</Text>
            </View>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>{formatCurrency(dailyAverage)}</Text>
            <Text style={[styles.statHint, { color: theme.colors.textMuted }]}>Last 7 days tracked</Text>
          </AppCard>
        </View>

        <AppCard style={styles.block}>
          <Text style={[styles.blockTitle, { color: theme.colors.text }]}>Weekly Spending</Text>
          <BarChart data={weeklyData} />
        </AppCard>

        <AppCard style={styles.block}>
          <Text style={[styles.blockTitle, { color: theme.colors.text }]}>Category Breakdown</Text>
          <DonutChart data={categoryBreakdown} totalAmount={totalExpenses} />
        </AppCard>

        <AppCard style={[styles.insightCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <View style={styles.insightRow}>
            <View style={[styles.insightIconWrap, { backgroundColor: theme.colors.primary }]}>
              <TrendingUpIcon color={theme.colors.surface} size={16} />
            </View>
            <View style={styles.insightContent}>
              <Text style={[styles.insightTitle, { color: theme.colors.text }]}>Smart Insight</Text>
              <Text style={[styles.insightText, { color: theme.colors.textMuted }]}>{insightText}</Text>
            </View>
          </View>
        </AppCard>
      </AnimatedScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.lg,
  },
  eyebrow: {
    fontSize: 14,
    fontWeight: '500',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    padding: spacing.lg,
  },
  statHead: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  statHint: {
    fontSize: 11,
    marginTop: spacing.sm,
  },
  block: {
    marginTop: spacing.lg,
    padding: spacing.lg,
  },
  blockTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: spacing.lg,
  },
  insightCard: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderWidth: 1,
  },
  insightRow: {
    flexDirection: 'row',
  },
  insightIconWrap: {
    alignItems: 'center',
    borderRadius: radius.md,
    height: 40,
    justifyContent: 'center',
    marginRight: spacing.lg,
    width: 40,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  insightText: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.sm,
  },
});
