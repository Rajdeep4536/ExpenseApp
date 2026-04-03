import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { AppCard } from '../components/AppCard';
import { BarChart } from '../components/BarChart';
import { DonutChart } from '../components/DonutChart';
import { ScreenContainer } from '../components/ScreenContainer';
import { CalendarIcon, TrendingDownIcon, TrendingUpIcon } from '../components/icons/AppIcons';
import { categoryBreakdown, monthlySpending } from '../data/mockData';
import { spacing, radius } from '../theme/theme';

export function InsightsScreen() {
  const { theme } = useTheme();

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
            <Text style={[styles.statValue, { color: theme.colors.success }]}>-12%</Text>
            <Text style={[styles.statHint, { color: theme.colors.textMuted }]}>You saved ₹1,550</Text>
          </AppCard>

          <AppCard style={styles.statCard}>
            <View style={styles.statHead}>
              <CalendarIcon color={theme.colors.primary} size={16} />
              <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>Daily Average</Text>
            </View>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>₹415</Text>
            <Text style={[styles.statHint, { color: theme.colors.textMuted }]}>30 days tracked</Text>
          </AppCard>
        </View>

        <AppCard style={styles.block}>
          <Text style={[styles.blockTitle, { color: theme.colors.text }]}>Monthly Spending</Text>
          <BarChart data={monthlySpending} />
        </AppCard>

        <AppCard style={styles.block}>
          <Text style={[styles.blockTitle, { color: theme.colors.text }]}>Category Breakdown</Text>
          <DonutChart data={categoryBreakdown} />
        </AppCard>

        <AppCard style={[styles.insightCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <View style={styles.insightRow}>
            <View style={[styles.insightIconWrap, { backgroundColor: theme.colors.primary }]}>
              <TrendingUpIcon color={theme.colors.surface} size={16} />
            </View>
            <View style={styles.insightContent}>
              <Text style={[styles.insightTitle, { color: theme.colors.text }]}>Smart Insight</Text>
              <Text style={[styles.insightText, { color: theme.colors.textMuted }]}>
                Your food spending is 15% higher than usual. Consider meal
                prepping to save ₹800 next month.
              </Text>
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
