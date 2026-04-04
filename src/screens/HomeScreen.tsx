import React, { useCallback, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { BalanceCard } from '../components/BalanceCard';
import { CategoryCard } from '../components/CategoryCard';
import { QuickActionButton } from '../components/QuickActionButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { ExpenseList } from '../components/ExpenseList';
import { ChartIcon, PlusIcon, UsersIcon } from '../components/icons/AppIcons';
import { useExpenseStore } from '../store/expenseStore';
import { Expense } from '../types/expense';
import { spacing } from '../theme/theme';

type Props = {
  onQuickAction: (screen: 'AddExpense' | 'Groups' | 'Insights') => void;
};

export function HomeScreen({ onQuickAction }: Props) {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { user } = useAuth();
  const currentMonthExpenses = useExpenseStore(store => store.currentMonthExpenses);
  const monthOverMonthChange = useExpenseStore(store => store.monthOverMonthChange);
  const categoryBreakdown = useExpenseStore(store => store.categoryBreakdown);
  const recentExpenses = useExpenseStore(store => store.recentExpenses);

  const userName = useMemo(() => {
    if (!user?.email) {
      return 'Hi there';
    }

    const [namePart] = user.email.split('@');
    return `Hi ${namePart.charAt(0).toUpperCase()}${namePart.slice(1)}`;
  }, [user?.email]);

  const balanceBadgeText = useMemo(() => {
    if (monthOverMonthChange === 0) {
      return 'No change vs last month';
    }

    const direction = monthOverMonthChange < 0 ? '↓' : '↑';
    return `${direction} ${Math.abs(monthOverMonthChange)}% vs last month`;
  }, [monthOverMonthChange]);

  const topCategories = categoryBreakdown.slice(0, 3);
  const handlePressExpense = useCallback(
    (expense: Expense) => {
      navigation.navigate('EditExpense', {
        expense,
        expenseId: expense.id,
      });
    },
    [navigation],
  );

  return (
    <ScreenContainer>
      <AnimatedScreen>
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.colors.textMuted }]}>Good morning</Text>
            <Text style={[styles.name, { color: theme.colors.text }]}>{userName}</Text>
          </View>
          <View style={[styles.avatar, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.avatarLabel}>{userName.replace('Hi ', '').charAt(0) || 'R'}</Text>
          </View>
        </View>

        <BalanceCard amount={currentMonthExpenses} badgeText={balanceBadgeText} />

        <View style={styles.section}>
          <SectionHeader title="Categories" />
          <View style={styles.categoryRow}>
            {topCategories.map(category => (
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
          <ExpenseList expenses={recentExpenses} onPressExpense={handlePressExpense} />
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
