import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { AppCard } from '../components/AppCard';
import { GroupCard } from '../components/GroupCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';
import { PlusIcon } from '../components/icons/AppIcons';
import { groups } from '../data/mockData';
import { colors } from '../theme/colors';
import { radius, shadows, spacing } from '../theme/theme';

export function GroupsScreen() {
  return (
    <ScreenContainer>
      <AnimatedScreen>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrow}>Your Groups</Text>
            <Text style={styles.title}>Split Expenses</Text>
          </View>
          <View style={[styles.addButton, shadows.card]}>
            <PlusIcon color={colors.surface} size={18} />
          </View>
        </View>

        <View style={styles.statsRow}>
          <StatCard label="You owe" tone="danger" value="₹1,700" />
          <StatCard label="You get back" tone="success" value="₹2,800" />
        </View>

        <AppCard style={styles.netCard}>
          <View style={styles.netRow}>
            <Text style={styles.netLabel}>Net Balance</Text>
            <Text style={styles.netValue}>+₹1,100</Text>
          </View>
          <Text style={styles.netHint}>Overall, you get back money</Text>
        </AppCard>

        <View style={styles.section}>
          <SectionHeader title="All Groups" />
          {groups.map(group => (
            <GroupCard key={group.id} {...group} />
          ))}
        </View>
      </AnimatedScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  netCard: {
    backgroundColor: colors.primaryLight,
    borderColor: '#D8E4FF',
    marginTop: spacing.lg,
    padding: spacing.lg,
  },
  netRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  netLabel: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  netValue: {
    color: colors.success,
    fontSize: 24,
    fontWeight: '700',
  },
  netHint: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: spacing.sm,
    fontWeight: '500',
  },
  section: {
    marginTop: spacing.xl,
  },
});
