import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {AnimatedScreen} from '../components/AnimatedScreen';
import {AppCard} from '../components/AppCard';
import {BarChart} from '../components/BarChart';
import {DonutChart} from '../components/DonutChart';
import {ScreenContainer} from '../components/ScreenContainer';
import {CalendarIcon, TrendingDownIcon, TrendingUpIcon} from '../components/icons/AppIcons';
import {categoryBreakdown, monthlySpending} from '../data/mockData';
import {colors} from '../theme/colors';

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
            <Text style={[styles.statValue, {color: colors.success}]}>-12%</Text>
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
    marginBottom: 20,
    marginTop: 8,
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: 14,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
  },
  statHead: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 12,
  },
  statValue: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  statHint: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 4,
  },
  block: {
    marginTop: 20,
    padding: 16,
  },
  blockTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 16,
  },
  insightCard: {
    backgroundColor: colors.primaryTint,
    borderColor: '#D8E4FF',
    marginTop: 20,
    padding: 16,
  },
  insightRow: {
    flexDirection: 'row',
  },
  insightIconWrap: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
    height: 32,
    justifyContent: 'center',
    marginRight: 12,
    width: 32,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  insightText: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
  },
});
