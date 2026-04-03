import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { BalanceCard } from '../components/BalanceCard';
import { CategoryCard } from '../components/CategoryCard';
import { QuickActionButton } from '../components/QuickActionButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { TransactionItem } from '../components/TransactionItem';
import { ChartIcon, PlusIcon, UsersIcon } from '../components/icons/AppIcons';
import { homeCategories, transactions } from '../data/mockData';
import { colors } from '../theme/colors';
import { spacing } from '../theme/theme';

type Props = {
  onQuickAction: (screen: 'AddExpense' | 'Groups' | 'Insights') => void;
};

export function HomeScreen({ onQuickAction }: Props) {
  return (
    <ScreenContainer>
      <AnimatedScreen>
        <View style={styles.header}>
          <Text style={styles.greeting}>Good morning</Text>
          <Text style={styles.name}>Hi Rajdeep</Text>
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
    marginBottom: spacing.xl,
    marginTop: spacing.sm,
  },
  greeting: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '500',
  },
  name: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  section: {
    marginTop: spacing.xl,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
});
