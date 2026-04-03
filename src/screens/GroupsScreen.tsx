import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { AppCard } from '../components/AppCard';
import { GroupCard } from '../components/GroupCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';
import { PlusIcon } from '../components/icons/AppIcons';
import { groups } from '../data/mockData';
import { radius, shadows, spacing } from '../theme/theme';

export function GroupsScreen() {
  const { theme } = useTheme();

  return (
    <ScreenContainer>
      <AnimatedScreen>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Your Groups</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Split Expenses</Text>
          </View>
          <View style={[styles.addButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, shadows.card]}>
            <PlusIcon color={theme.colors.text} size={18} />
          </View>
        </View>

        <View style={styles.statsRow}>
          <StatCard label="You owe" tone="danger" value="₹1,700" />
          <StatCard label="You get back" tone="success" value="₹2,800" />
        </View>

        <AppCard style={[styles.netCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <View style={styles.netRow}>
            <Text style={[styles.netLabel, { color: theme.colors.text }]}>Net Balance</Text>
            <Text style={[styles.netValue, { color: theme.colors.success }]}>+₹1,100</Text>
          </View>
          <Text style={[styles.netHint, { color: theme.colors.textMuted }]}>Overall, you get back money</Text>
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
  addButton: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  netCard: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderWidth: 1,
  },
  netRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  netLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  netValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  netHint: {
    fontSize: 12,
    marginTop: spacing.sm,
    fontWeight: '500',
  },
  section: {
    marginTop: spacing.lg,
  },
});
