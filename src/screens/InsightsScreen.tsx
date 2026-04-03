import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { AppCard } from '../components/AppCard';
import { BarChart } from '../components/BarChart';
import { DonutChart } from '../components/DonutChart';
import { ScreenContainer } from '../components/ScreenContainer';
import { CalendarIcon, TrendingDownIcon, TrendingUpIcon } from '../components/icons/AppIcons';
import { categoryBreakdown, monthlySpending } from '../data/mockData';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/theme';

export function InsightsScreen() {
  return (
    <ScreenContainer>
      <AnimatedScreen>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Analytics</Text>
          <Text style={styles.title}>Spending Insights</Text>
        </View>

        <View style={styles.statsRow}>
          <AppCard style={styles.statCard}>
            <View style={styles.statHead}>
              <TrendingDownIcon color={colors.success} size={16} />
              <Text style={styles.statLabel}>vs Last Month</Text>
            </View>
            <Text style={[styles.statValue, { color: colors.success }]}>-12%</Text>
            <Text style={styles.statHint}>You saved ₹1,550</Text>
          </AppCard>

          <AppCard style={styles.statCard}>
            <View style={styles.statHead}>
              <CalendarIcon color={colors.primary} size={16} />
              <Text style={styles.statLabel}>Daily Average</Text>
            </View>
            <Text style={styles.statValue}>₹415</Text>
            <Text style={styles.statHint}>30 days tracked</Text>
          </AppCard>
        </View>

        <AppCard style={styles.block}>
          <Text style={styles.blockTitle}>Monthly Spending</Text>
          <BarChart data={monthlySpending} />
        </AppCard>

        <AppCard style={styles.block}>
          <Text style={styles.blockTitle}>Category Breakdown</Text>
          <DonutChart data={categoryBreakdown} />
        </AppCard>

        <AppCard style={styles.insightCard}>
          <View style={styles.insightRow}>
            <View style={styles.insightIconWrap}>
              <TrendingUpIcon color={colors.surface} size={16} />
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Smart Insight</Text>
              <Text style={styles.insightText}>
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
    marginBottom: spacing.xl,
    marginTop: spacing.sm,
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '500',
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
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
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '500',
  },
  statValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
  },
  statHint: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: spacing.sm,
  },
  block: {
    marginTop: spacing.xl,
    padding: spacing.lg,
  },
  blockTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: spacing.lg,
  },
  insightCard: {
    backgroundColor: colors.primaryLight,
    borderColor: '#D8E4FF',
    marginTop: spacing.xl,
    padding: spacing.lg,
  },
  insightRow: {
    flexDirection: 'row',
  },
  insightIconWrap: {
    alignItems: 'center',
    backgroundColor: colors.primary,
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
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  insightText: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.sm,
  },
});
