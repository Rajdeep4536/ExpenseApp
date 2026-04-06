import React, { useCallback, useMemo, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { LayoutAnimation, Platform, StyleSheet, Text, UIManager, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { BalanceCard } from '../components/BalanceCard';
import { StatCard } from '../components/StatCard';
import { CategoryCard } from '../components/CategoryCard';
import { QuickActionButton } from '../components/QuickActionButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { ExpenseList } from '../components/ExpenseList';
import { SelectionBar } from '../components/SelectionBar';
import { AlertDialog } from '../components/AlertDialog';
import { formatCurrency } from '../utils/currency';
import { retryExpenseStoreSync, selectExpensesReady, useExpenseStore, removeExpensesBulk } from '../store/expenseStore';
import { Transaction } from '../types/expense';
import { spacing } from '../theme/theme';
import { useUserProfile } from './profile/useUserProfile';
import { PlusIcon, WalletIcon, ChartIcon } from '../components/icons/AppIcons';

type Props = {
  onQuickAction: (screen: 'AddExpense' | 'Budget' | 'Insights') => void;
};

type TimePeriod = 'morning' | 'afternoon' | 'evening' | 'night';

const getTimePeriod = (): TimePeriod => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
};

const PERIOD_LABEL: Record<TimePeriod, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
  night: 'Night',
};

const GENZ_TAGLINES: Record<TimePeriod, string[]> = {
  morning: [
    'Good morning ☀️ — let’s track that money 💸',
    'Hey! Ready to save some cash today? 🚀',
    'Rise and budget — your wallet called, it wants clarity ✨',
    'Morning mode: receipts in, stress out 📱',
  ],
  afternoon: [
    'Afternoon grind — keep that spend in check 💳',
    'Lunch hour? Perfect time to log a quick expense 🍽️',
    'Midday vibes — stay ahead of surprise spends ⚡',
    'You’re doing great — one tap closer to money peace 💪',
  ],
  evening: [
    'Evening vibes 🌙 — check your spend game',
    'Wind down, wrap up — see where today’s money went 🌆',
    'Golden hour for a quick spending recap ✨',
    'Almost there — your dashboard’s got the tea ☕',
  ],
  night: [
    'Night owl budget check? Iconic. 🦉',
    'Late-night clarity hits different — peek your totals 🌟',
    'Rest easy — tomorrow’s spends start with a clean slate 🌙',
    'Dream big, spend smart — see you tomorrow 💫',
  ],
};

const pickStableTagline = (period: TimePeriod, seed: string) => {
  const pool = GENZ_TAGLINES[period];
  let hash = 0;
  const key = `${period}:${seed}`;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash << 5) - hash + key.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % pool.length;
  return pool[index];
};

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export function HomeScreen({ onQuickAction }: Props) {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const expensesReady = useExpenseStore(selectExpensesReady);
  const expenseError = useExpenseStore(store => store.error);
  const listLoading = !expensesReady && !expenseError;
  const currentMonthExpenses = useExpenseStore(store => store.currentMonthExpenses);
  const currentMonthIncome = useExpenseStore(store => store.currentMonthIncome);
  const currentMonthBalance = useExpenseStore(store => store.currentMonthBalance);
  const monthOverMonthChange = useExpenseStore(store => store.monthOverMonthChange);
  const categoryBreakdown = useExpenseStore(store => store.categoryBreakdown);
  const recentExpenses = useExpenseStore(store => store.recentExpenses);

  // Selection mode state
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const timePeriod = getTimePeriod();

  const displayFirstName = useMemo(() => {
    const raw = profile?.name?.trim();
    if (raw) {
      const [first] = raw.split(/\s+/);
      if (first?.length) {
        return first;
      }
    }
    return 'there';
  }, [profile?.name]);

  const tagline = useMemo(
    () => pickStableTagline(timePeriod, profile?.name ?? user?.uid ?? 'guest'),
    [profile?.name, timePeriod, user?.uid],
  );

  const balanceBadgeText = useMemo(() => {
    if (!expensesReady) {
      return 'No change vs last month';
    }
    if (monthOverMonthChange === 0) {
      return 'No change vs last month';
    }

    const direction = monthOverMonthChange < 0 ? '↓' : '↑';
    return `${direction} ${Math.abs(monthOverMonthChange)}% vs last month`;
  }, [expensesReady, monthOverMonthChange]);

  const topCategories = categoryBreakdown.slice(0, 3);
  const handlePressExpense = useCallback(
    (expense: Transaction) => {
      navigation.navigate('EditExpense', {
        expense,
        expenseId: expense.id,
      });
    },
    [navigation],
  );

  // Selection mode handlers
  const handleEnterSelectionMode = useCallback((expenseId: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectionMode(true);
    setSelectedIds([expenseId]);
  }, []);

  const handleToggleSelection = useCallback((expenseId: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectedIds(prev => {
      if (prev.includes(expenseId)) {
        const newSelected = prev.filter(id => id !== expenseId);
        if (newSelected.length === 0) {
          setSelectionMode(false);
        }
        return newSelected;
      } else {
        return [...prev, expenseId];
      }
    });
  }, []);

  const handleCancelSelection = useCallback(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectionMode(false);
    setSelectedIds([]);
  }, []);

  const handleDeleteSelected = useCallback(() => {
    if (selectedIds.length > 0) {
      setShowDeleteDialog(true);
    }
  }, [selectedIds]);

  const handleConfirmDelete = useCallback(async () => {
    try {
      await removeExpensesBulk(selectedIds);
      setShowDeleteDialog(false);
      setSelectionMode(false);
      setSelectedIds([]);
    } catch (error) {
      // Error handling is done in the store
      console.warn('Failed to delete expenses:', error);
    }
  }, [selectedIds]);

  const handleCancelDelete = useCallback(() => {
    setShowDeleteDialog(false);
  }, []);

  return (
    <ScreenContainer>
      <AnimatedScreen>
        <View style={styles.header}>
          <View style={styles.greetingSection}>
            <View style={styles.greetingTop}>
              <Text style={[styles.timeLabel, { color: theme.colors.primary }]}>
                {PERIOD_LABEL[timePeriod]}
              </Text>
              <View style={[styles.dot, { backgroundColor: theme.colors.textMuted }]} />
              <Text style={[styles.dateLabel, { color: theme.colors.textMuted }]}>
                {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </Text>
            </View>
            <Text style={[styles.hiLine, { color: theme.colors.text }]}>
              Hi {displayFirstName}
            </Text>
            <Text style={[styles.mainGreeting, { color: theme.colors.text }]}>{tagline}</Text>
          </View>
          <View style={[styles.avatarWrapper]}>
            <View style={[styles.avatar, { backgroundColor: theme.colors.primary }]}>
              <Text style={styles.avatarLabel}>
                {(displayFirstName.charAt(0) || 'S').toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        <BalanceCard
          amount={expensesReady ? currentMonthBalance : 0}
          badgeText={balanceBadgeText}
          title="Net Balance This Month"
          loadError={Boolean(expenseError)}
          loading={!expensesReady && !expenseError}
        />

        <View style={styles.metricsRow}>
          <StatCard
            label="Total Income"
            tone="success"
            value={expensesReady ? formatCurrency(currentMonthIncome) : '—'}
          />
          <StatCard
            label="Total Expenses"
            tone="danger"
            value={expensesReady ? formatCurrency(currentMonthExpenses) : '—'}
          />
        </View>

        <View style={styles.section}>
          <SectionHeader title="Top Categories" />
          {expensesReady && topCategories.length === 0 ? (
            <Text style={[styles.emptyHint, { color: theme.colors.textMuted }]}>
              No spending data yet. Add an expense to see categories.
            </Text>
          ) : (
            <View style={styles.categoryRow}>
              {topCategories.map(category => (
                <CategoryCard key={category.name} {...category} />
              ))}
            </View>
          )}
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
              Icon={WalletIcon}
              label="Budget"
              onPress={() => onQuickAction('Budget')}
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
          {selectionMode ? (
            <SelectionBar
              visible={selectionMode}
              selectedCount={selectedIds.length}
              onDelete={handleDeleteSelected}
              onCancel={handleCancelSelection}
            />
          ) : null}
          <ExpenseList
            expenses={recentExpenses}
            loadError={Boolean(expenseError)}
            loading={listLoading}
            onPressExpense={handlePressExpense}
            onRetryLoad={user?.uid ? () => retryExpenseStoreSync(user.uid) : undefined}
            selectionMode={selectionMode}
            selectedIds={selectedIds}
            onToggleSelection={handleToggleSelection}
            onEnterSelectionMode={handleEnterSelectionMode}
          />
        </View>

        <AlertDialog
          visible={showDeleteDialog}
          title="Delete Transactions"
          message={`Are you sure you want to delete ${selectedIds.length} selected transaction${selectedIds.length === 1 ? '' : 's'}? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      </AnimatedScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  greetingSection: {
    flex: 1,
    marginRight: spacing.lg,
    minWidth: 0,
  },
  greetingTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  timeLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginHorizontal: spacing.sm,
  },
  dateLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  hiLine: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  mainGreeting: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 22,
  },
  avatarWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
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
    fontSize: 16,
    fontWeight: '700',
  },
  section: {
    marginTop: spacing.lg,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  quickActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  emptyHint: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
});
