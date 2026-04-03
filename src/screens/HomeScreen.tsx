import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { BalanceCard } from '../components/BalanceCard';
import { CategoryCard } from '../components/CategoryCard';
import { QuickActionButton } from '../components/QuickActionButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { TransactionItem } from '../components/TransactionItem';
import { ChartIcon, PlusIcon, UsersIcon } from '../components/icons/AppIcons';
import { homeCategories, transactions } from '../data/mockData';
import { spacing } from '../theme/theme';

type Props = {
  onQuickAction: (screen: 'AddExpense' | 'Groups' | 'Insights') => void;
};

export function HomeScreen({ onQuickAction }: Props) {
  const { theme } = useTheme();

  return (
    <ScreenContainer>
      <AnimatedScreen>
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.colors.textMuted }]}>Good morning</Text>
            <Text style={[styles.name, { color: theme.colors.text }]}>Hi Rajdeep</Text>
          </View>
          <View style={[styles.avatar, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.avatarLabel}>R</Text>
          </View>
        </View>

        <BalanceCard />

        <View style={styles.section}>
          <SectionHeader title="Categories" />
          <View style={styles.categoryRow}>
            {homeCategories.map(category => (
              <CategoryCard key={category.name} {...category} />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Quick Actions" />
          <View style={styles.quickActionsRow}>
            <QuickActionButton
              Icon={PlusIcon}
              label="Add"
              onPress={() => onQuickAction('AddExpense')}
              primary
            />
            <QuickActionButton
              Icon={UsersIcon}
              label="Split"
              onPress={() => onQuickAction('Groups')}
            />
            <QuickActionButton
              Icon={ChartIcon}
              label="Insights"
              onPress={() => onQuickAction('Insights')}
            />
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Recent Transactions" />
          {transactions.map(transaction => (
            <TransactionItem key={transaction.id} {...transaction} />
          ))}
        </View>
      </AnimatedScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  greeting: {
    fontSize: 14,
    fontWeight: '500',
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  avatar: {
    alignItems: 'center',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  avatarLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  section: {
    marginTop: spacing.lg,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
