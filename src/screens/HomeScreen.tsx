import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Animated, Easing, LayoutAnimation, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, UIManager, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { AppCard } from '../components/AppCard';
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
import { parseExpenseDate } from '../utils/expenseDisplay';
import { retryExpenseStoreSync, selectExpensesReady, useExpenseStore, removeExpensesBulk } from '../store/expenseStore';
import { Transaction } from '../types/expense';
import { spacing } from '../theme/theme';
import { useUserProfile } from './profile/useUserProfile';
import { useUserCategories } from '../hooks/useUserCategories';
import { useUserGoals } from '../hooks/useUserGoals';
import { PlusIcon, WalletIcon, ChartIcon, ChevronRightIcon, PenIcon, TrashIcon } from '../components/icons/AppIcons';
import { useNetworkGuard } from '../hooks/useNetworkGuard';
import { useFeedback } from '../feedback/FeedbackProvider';
import { expenseCategories } from '../data/mockData';
import { syncGoalsProgress } from '../services/goalService';
import { snoozeReactivationCard } from '../services/profileService';
import type { UserGoal } from '../types/goal';

type Props = {
  onQuickAction: (screen: 'AddExpense' | 'Budget' | 'Insights') => void;
};

type TimePeriod = 'morning' | 'afternoon' | 'evening' | 'night';
type TransactionTypeFilter = 'all' | 'income' | 'expense';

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

const pickMoneyTips = (args: {
  monthExpense: number;
  monthIncome: number;
  topCategoryName: string;
  topCategoryAmount: number;
  weeklyDelta: number;
}) => {
  const tips: string[] = [];
  const { monthExpense, monthIncome, topCategoryName, topCategoryAmount, weeklyDelta } = args;

  if (monthIncome > 0 && monthExpense > monthIncome * 0.8) {
    tips.push('Spending is getting close to income 👀 try a 24h pause before non-essential buys.');
  }
  if (topCategoryName && topCategoryAmount > 0) {
    tips.push(`${topCategoryName} is your top spend 📊 cap it this week to save faster.`);
  }
  if (weeklyDelta > 0) {
    tips.push('This week is trending higher 📈 switch one paid meal to home-cooked today 🍲.');
  } else if (weeklyDelta < 0) {
    tips.push('Great control this week ✅ keep this routine for 3 more days.');
  }
  tips.push('Split your budget by week 🗓️ so month-end feels lighter.');
  tips.push('Log spends right after payment ⚡ awareness cuts impulse spending.');
  tips.push('Use UPI notes for purpose tags 🏷️ you will spot waste patterns faster.');
  tips.push('Tiny daily savings still stack 💰 consistency beats intensity.');
  tips.push('Keep one no-spend day each week 🌿 your wallet will thank you.');
  tips.push('If net balance is positive, move a small part to savings jar 🚀.');
  tips.push('Before checkout: need or want? 🤔 that 5-second check saves real money.');
  tips.push('Big goals are built from small repeats 🔁 one smart choice at a time.');

  return tips;
};

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export function HomeScreen({ onQuickAction }: Props) {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const { items: userCategories } = useUserCategories();
  const { requireNetwork } = useNetworkGuard();
  const { showSuccess } = useFeedback();
  const expensesReady = useExpenseStore(selectExpensesReady);
  const expenseError = useExpenseStore(store => store.error);
  const listLoading = !expensesReady && !expenseError;
  const currentMonthExpenses = useExpenseStore(store => store.currentMonthExpenses);
  const currentMonthIncome = useExpenseStore(store => store.currentMonthIncome);
  const currentMonthBalance = useExpenseStore(store => store.currentMonthBalance);
  const monthOverMonthChange = useExpenseStore(store => store.monthOverMonthChange);
  const categoryBreakdown = useExpenseStore(store => store.categoryBreakdown);
  const recentExpenses = useExpenseStore(store => store.recentExpenses);
  const allTransactions = useExpenseStore(store => store.expenses);
  const { items: goals, activeGoals, createGoal, updateGoalTarget, removeGoal } = useUserGoals();

  // Selection mode state
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TransactionTypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalCategory, setGoalCategory] = useState('Food');
  const [goalTarget, setGoalTarget] = useState('');
  const [isSavingGoal, setIsSavingGoal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<UserGoal | null>(null);
  const [goalToDelete, setGoalToDelete] = useState<UserGoal | null>(null);
  const [showReactivationFlow, setShowReactivationFlow] = useState(false);
  const [greetingIndex, setGreetingIndex] = useState(0);
  const greetingOpacity = React.useRef(new Animated.Value(1)).current;
  const greetingTranslateY = React.useRef(new Animated.Value(0)).current;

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

  const weeklyDeltaForTips = useMemo(() => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);
    const prevWeekStart = new Date(weekStart);
    prevWeekStart.setDate(weekStart.getDate() - 7);

    let thisWeekSpend = 0;
    let prevWeekSpend = 0;

    recentExpenses.forEach(tx => {
      if (tx.type !== 'expense') return;
      const when = parseExpenseDate(tx.date);
      if (Number.isNaN(when.getTime())) return;
      if (when >= weekStart) {
        thisWeekSpend += tx.amount;
      } else if (when >= prevWeekStart && when < weekStart) {
        prevWeekSpend += tx.amount;
      }
    });
    return thisWeekSpend - prevWeekSpend;
  }, [recentExpenses]);

  const greetingPool = useMemo(() => {
    const baseline = [
      pickStableTagline(timePeriod, profile?.name ?? user?.uid ?? 'guest'),
      ...GENZ_TAGLINES[timePeriod],
    ];
    const top = categoryBreakdown[0];
    const aiTips = pickMoneyTips({
      monthExpense: currentMonthExpenses,
      monthIncome: currentMonthIncome,
      topCategoryName: top?.name ?? '',
      topCategoryAmount: top?.value ?? 0,
      weeklyDelta: weeklyDeltaForTips,
    });
    return Array.from(new Set([...baseline, ...aiTips]));
  }, [
    categoryBreakdown,
    currentMonthExpenses,
    currentMonthIncome,
    weeklyDeltaForTips,
    profile?.name,
    timePeriod,
    user?.uid,
  ]);
  const tagline = greetingPool[greetingIndex % Math.max(greetingPool.length, 1)] ?? '';

  useEffect(() => {
    setGreetingIndex(0);
  }, [timePeriod, profile?.name]);

  useEffect(() => {
    if (greetingPool.length <= 1) return;
    const timer = setInterval(() => {
      setGreetingIndex(prev => (prev + 1) % greetingPool.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [greetingPool]);

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(greetingOpacity, {
          toValue: 0,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(greetingTranslateY, {
          toValue: -6,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(greetingOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(greetingTranslateY, {
          toValue: 0,
          duration: 420,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [greetingIndex, greetingOpacity, greetingTranslateY]);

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

  const streakDays = profile?.streakDays ?? 0;
  const consistencyScore = profile?.consistencyScore ?? 0;
  const reactivationSnoozedUntil = profile?.reactivationSnoozedUntil ?? 0;
  const inactiveDays = useMemo(() => {
    const key = profile?.lastLoggedDate;
    if (!key) return 0;
    const then = new Date(key);
    if (Number.isNaN(then.getTime())) return 0;
    return Math.max(0, Math.floor((Date.now() - then.getTime()) / (24 * 60 * 60 * 1000)));
  }, [profile?.lastLoggedDate]);
  const showComebackCard = inactiveDays >= 3 && Date.now() > reactivationSnoozedUntil;
  const engagementSummary = useMemo(() => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);
    const prevWeekStart = new Date(weekStart);
    prevWeekStart.setDate(weekStart.getDate() - 7);

    let thisWeekSpend = 0;
    let prevWeekSpend = 0;

    recentExpenses.forEach(tx => {
      if (tx.type !== 'expense') return;
      const when = parseExpenseDate(tx.date);
      if (Number.isNaN(when.getTime())) return;
      if (when >= weekStart) {
        thisWeekSpend += tx.amount;
      } else if (when >= prevWeekStart && when < weekStart) {
        prevWeekSpend += tx.amount;
      }
    });

    const delta = thisWeekSpend - prevWeekSpend;
    const direction = delta > 0 ? 'up' : delta < 0 ? 'down' : 'same';
    return { thisWeekSpend, prevWeekSpend, delta, direction };
  }, [recentExpenses]);

  const topCategories = categoryBreakdown.slice(0, 3);
  const goalCategoryOptions = useMemo(
    () =>
      Array.from(
        new Set([
          ...expenseCategories.map(c => c.name),
          ...userCategories.filter(c => c.type === 'expense').map(c => c.name),
        ]),
      ),
    [userCategories],
  );
  const filterCategories = useMemo(
    () => ['All', ...Array.from(new Set(recentExpenses.map(x => x.category))).slice(0, 6)],
    [recentExpenses],
  );
  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recentExpenses.filter(tx => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) {
        return false;
      }
      if (categoryFilter !== 'All' && tx.category !== categoryFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      const haystack = `${tx.category} ${tx.note} ${tx.paymentMethod} ${tx.amount}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [categoryFilter, recentExpenses, searchQuery, typeFilter]);
  const hasFilters = searchQuery.trim().length > 0 || typeFilter !== 'all' || categoryFilter !== 'All';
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
    if (!requireNetwork()) return;
    try {
      await removeExpensesBulk(selectedIds);
      setShowDeleteDialog(false);
      setSelectionMode(false);
      setSelectedIds([]);
    } catch (error) {
      // Error handling is done in the store
      console.warn('Failed to delete expenses:', error);
    }
  }, [requireNetwork, selectedIds]);

  const handleCancelDelete = useCallback(() => {
    setShowDeleteDialog(false);
  }, []);

  const handleCreateGoal = useCallback(async () => {
    if (!requireNetwork() || !user?.uid) return;
    const target = Number(goalTarget.replace(/\D/g, ''));
    if (!goalCategory.trim()) return;
    if (!Number.isFinite(target) || target < 100) {
      return;
    }
    try {
      setIsSavingGoal(true);
      if (editingGoal) {
        await updateGoalTarget(editingGoal.id, target);
      } else {
        await createGoal({ category: goalCategory.trim(), targetAmount: target });
      }
      await syncGoalsProgress(user.uid, allTransactions);
      setShowGoalModal(false);
      setEditingGoal(null);
      setGoalTarget('');
    } catch (e) {
      console.warn('Failed to create goal', e);
    } finally {
      setIsSavingGoal(false);
    }
  }, [allTransactions, createGoal, editingGoal, goalCategory, goalTarget, requireNetwork, updateGoalTarget, user?.uid]);

  const handleDeleteGoal = useCallback(async () => {
    if (!requireNetwork() || !goalToDelete) return;
    try {
      await removeGoal(goalToDelete.id);
      setGoalToDelete(null);
    } catch (e) {
      console.warn('Failed to delete goal', e);
    }
  }, [goalToDelete, removeGoal, requireNetwork]);

  const handleSnoozeReactivation = useCallback(async () => {
    if (!profile?.userId || !requireNetwork()) return;
    await snoozeReactivationCard(profile.userId, 2);
    setShowReactivationFlow(false);
    showSuccess('Comeback card snoozed for 2 days.');
  }, [profile?.userId, requireNetwork, showSuccess]);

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
            <Animated.Text
              style={[
                styles.mainGreeting,
                {
                  color: theme.colors.text,
                  opacity: greetingOpacity,
                  transform: [{ translateY: greetingTranslateY }],
                },
              ]}>
              {tagline}
            </Animated.Text>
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

        <AppCard style={styles.engagementCard}>
          <View style={styles.engagementTopRow}>
            <Text style={[styles.engagementTitle, { color: theme.colors.text }]}>Consistency</Text>
            <Text style={[styles.engagementScore, { color: theme.colors.primary }]}>{consistencyScore}%</Text>
          </View>
          <Text style={[styles.engagementStreak, { color: theme.colors.text }]}>
            {streakDays > 0 ? `${streakDays} day streak` : 'Start your first streak today'}
          </Text>
          <Text style={[styles.engagementHint, { color: theme.colors.textMuted }]}>
            {engagementSummary.direction === 'same'
              ? `This week: ${formatCurrency(engagementSummary.thisWeekSpend)}`
              : engagementSummary.direction === 'down'
                ? `Great job. ${formatCurrency(Math.abs(engagementSummary.delta))} lower spend than last week.`
                : `${formatCurrency(engagementSummary.delta)} higher spend than last week. Check top category to optimize.`}
          </Text>
        </AppCard>
        {showComebackCard ? (
          <AppCard style={styles.reactivationCard}>
            <Text style={[styles.reactivationTitle, { color: theme.colors.text }]}>
              Comeback mode: {inactiveDays} days without logging
            </Text>
            <Text style={[styles.reactivationHint, { color: theme.colors.textMuted }]}>
              Resume in 60 seconds with guided actions and a quick challenge.
            </Text>
            <Pressable
              onPress={() => setShowReactivationFlow(true)}
              style={[styles.reactivationCta, { backgroundColor: theme.colors.primary }]}>
              <Text style={styles.reactivationCtaText}>Start comeback flow</Text>
            </Pressable>
          </AppCard>
        ) : null}

        <View style={styles.section}>
          <View style={styles.goalsHeaderRow}>
            <SectionHeader title="Challenges" />
            <Pressable onPress={() => setShowGoalModal(true)}>
              <Text style={[styles.goalAddText, { color: theme.colors.primary }]}>+ Add</Text>
            </Pressable>
          </View>
          {goals.length === 0 ? (
            <Text style={[styles.emptyHint, { color: theme.colors.textMuted }]}>
              Add a challenge to track category spending against a monthly cap.
            </Text>
          ) : (
            <View style={styles.goalsList}>
              {goals.slice(0, 4).map(goal => (
                <AppCard key={goal.id} style={styles.goalCard}>
                  <View style={styles.goalRow}>
                    <Text style={[styles.goalTitle, { color: theme.colors.text }]}>{goal.category}</Text>
                    <View style={styles.goalRightCluster}>
                      <Text
                        style={[
                          styles.goalStatusPill,
                          {
                            color:
                              goal.status === 'completed'
                                ? theme.colors.success
                                : goal.status === 'failed'
                                  ? theme.colors.danger
                                  : theme.colors.primary,
                          },
                        ]}>
                        {goal.status.toUpperCase()}
                      </Text>
                      {goal.status === 'active' ? (
                        <>
                          <Pressable
                            onPress={() => {
                              setEditingGoal(goal);
                              setGoalCategory(goal.category);
                              setGoalTarget(String(goal.targetAmount));
                              setShowGoalModal(true);
                            }}>
                            <PenIcon color={theme.colors.textMuted} size={15} />
                          </Pressable>
                          <Pressable onPress={() => setGoalToDelete(goal)}>
                            <TrashIcon color={theme.colors.danger} size={15} />
                          </Pressable>
                        </>
                      ) : null}
                    </View>
                  </View>
                  <View style={[styles.goalBarTrack, { backgroundColor: theme.colors.surfaceAlt }]}>
                    <View
                      style={[
                        styles.goalBarFill,
                        {
                          width: `${Math.min(goal.progressPercent, 100)}%`,
                          backgroundColor: goal.progressPercent >= 100 ? theme.colors.danger : theme.colors.primary,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.goalMeta, { color: theme.colors.textMuted }]}>
                    {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)} ({goal.progressPercent}%)
                  </Text>
                </AppCard>
              ))}
            </View>
          )}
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
          <View
            style={[
              styles.searchWrap,
              {
                backgroundColor: theme.colors.surfaceAlt,
                borderColor: theme.colors.border,
              },
            ]}>
            <TextInput
              onChangeText={setSearchQuery}
              placeholder="Search note, category, amount"
              placeholderTextColor={theme.colors.textMuted}
              style={[
                styles.searchInput,
                {
                  color: theme.colors.text,
                },
              ]}
              value={searchQuery}
            />
            {searchQuery.trim().length > 0 ? (
              <Pressable onPress={() => setSearchQuery('')} style={styles.clearBtn}>
                <Text style={[styles.clearBtnText, { color: theme.colors.textMuted }]}>Clear</Text>
              </Pressable>
            ) : null}
          </View>
          <Text style={[styles.filterLabel, { color: theme.colors.textMuted }]}>Type</Text>
          <View
            style={[
              styles.segmentedWrap,
              {
                backgroundColor: theme.colors.surfaceAlt,
                borderColor: theme.colors.border,
              },
            ]}>
            {(['all', 'expense', 'income'] as const).map(value => {
              const selected = typeFilter === value;
              return (
                <Pressable
                  key={value}
                  onPress={() => setTypeFilter(value)}
                  style={[
                    styles.segmentedItem,
                    selected
                      ? { backgroundColor: theme.colors.primary }
                      : null,
                  ]}>
                  <Text
                    style={[
                      styles.segmentedText,
                      { color: selected ? '#FFFFFF' : theme.colors.text },
                    ]}>
                    {value === 'all' ? 'All' : value === 'expense' ? 'Expense' : 'Income'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.categoryHeaderRow}>
            <Text style={[styles.filterLabel, { color: theme.colors.textMuted }]}>Category</Text>
            {hasFilters ? (
              <Pressable
                onPress={() => {
                  setSearchQuery('');
                  setTypeFilter('all');
                  setCategoryFilter('All');
                }}>
                <Text style={[styles.resetFiltersText, { color: theme.colors.primary }]}>Reset</Text>
              </Pressable>
            ) : null}
          </View>
          <Pressable
            onPress={() => setShowCategoryPicker(true)}
            style={[
              styles.categorySelector,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}>
            <View style={styles.categorySelectorLeft}>
              <View style={[styles.categoryDot, { backgroundColor: theme.colors.primary }]} />
              <Text style={[styles.categorySelectorText, { color: theme.colors.text }]}>
                {categoryFilter}
              </Text>
            </View>
            <ChevronRightIcon color={theme.colors.textMuted} size={16} />
          </Pressable>
          {selectionMode ? (
            <SelectionBar
              visible={selectionMode}
              selectedCount={selectedIds.length}
              onDelete={handleDeleteSelected}
              onCancel={handleCancelSelection}
            />
          ) : null}
          <ExpenseList
            expenses={filteredExpenses}
            loadError={Boolean(expenseError)}
            loading={listLoading}
            userCategories={userCategories}
            onPressExpense={handlePressExpense}
            onRetryLoad={user?.uid ? () => retryExpenseStoreSync(user.uid) : undefined}
            emptyText={
              searchQuery || typeFilter !== 'all' || categoryFilter !== 'All'
                ? 'No transactions match your current search/filters.'
                : undefined
            }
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
          destructive
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
        <Modal
          visible={showGoalModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowGoalModal(false)}>
          <Pressable style={styles.categoryModalOverlay} onPress={() => setShowGoalModal(false)}>
            <Pressable
              onPress={() => {}}
              style={[
                styles.categoryModalCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}>
              <Text style={[styles.categoryModalTitle, { color: theme.colors.text }]}>
                {editingGoal ? 'Edit challenge' : 'New challenge'}
              </Text>
              <Text style={[styles.goalFieldLabel, { color: theme.colors.textMuted }]}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.goalChipsRow}>
                {goalCategoryOptions.map(cat => {
                  const selected = goalCategory === cat;
                  return (
                  <Pressable
                      key={cat}
                      disabled={Boolean(editingGoal)}
                      onPress={() => setGoalCategory(cat)}
                      style={[
                        styles.goalChip,
                        {
                          borderColor: selected ? theme.colors.primary : theme.colors.border,
                          backgroundColor: selected ? theme.colors.primaryLight : theme.colors.surface,
                        },
                      ]}>
                      <Text style={{ color: selected ? theme.colors.primary : theme.colors.text, fontWeight: '600', fontSize: 12 }}>
                        {cat}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <Text style={[styles.goalFieldLabel, { color: theme.colors.textMuted }]}>Monthly cap (₹)</Text>
              <TextInput
                value={goalTarget}
                onChangeText={t => setGoalTarget(t.replace(/\D/g, ''))}
                keyboardType="number-pad"
                placeholder="e.g. 5000"
                placeholderTextColor={theme.colors.textMuted}
                style={[
                  styles.goalInput,
                  {
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                    backgroundColor: theme.colors.surfaceAlt,
                  },
                ]}
              />
              <View style={styles.goalActionsRow}>
                <Pressable
                  onPress={() => {
                    setShowGoalModal(false);
                    setEditingGoal(null);
                  }}
                  style={[styles.goalActionBtn, { borderColor: theme.colors.border }]}>
                  <Text style={{ color: theme.colors.text, fontWeight: '700' }}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleCreateGoal}
                  disabled={isSavingGoal}
                  style={[styles.goalActionBtn, { backgroundColor: theme.colors.primary }]}>
                  <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>{isSavingGoal ? 'Saving...' : editingGoal ? 'Update' : 'Save'}</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
        <AlertDialog
          visible={Boolean(goalToDelete)}
          title="Delete challenge"
          message={
            goalToDelete
              ? `Delete "${goalToDelete.category}" challenge? This cannot be undone.`
              : ''
          }
          confirmText="Delete"
          cancelText="Cancel"
          destructive
          onConfirm={handleDeleteGoal}
          onCancel={() => setGoalToDelete(null)}
        />
        <Modal
          visible={showReactivationFlow}
          transparent
          animationType="fade"
          onRequestClose={() => setShowReactivationFlow(false)}>
          <Pressable style={styles.categoryModalOverlay} onPress={() => setShowReactivationFlow(false)}>
            <Pressable
              onPress={() => {}}
              style={[
                styles.categoryModalCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}>
              <Text style={[styles.categoryModalTitle, { color: theme.colors.text }]}>Welcome back</Text>
              <Text style={[styles.emptyHint, { color: theme.colors.textMuted }]}>Pick a fast restart action:</Text>
              <Pressable
                style={[styles.flowAction, { borderColor: theme.colors.border }]}
                onPress={() => {
                  setShowReactivationFlow(false);
                  onQuickAction('AddExpense');
                }}>
                <Text style={[styles.flowActionTitle, { color: theme.colors.text }]}>Log one expense now</Text>
                <Text style={[styles.flowActionHint, { color: theme.colors.textMuted }]}>
                  Rebuild your streak immediately.
                </Text>
              </Pressable>
              <Pressable
                style={[styles.flowAction, { borderColor: theme.colors.border }]}
                onPress={() => {
                  setShowReactivationFlow(false);
                  setShowGoalModal(true);
                }}>
                <Text style={[styles.flowActionTitle, { color: theme.colors.text }]}>Create a mini challenge</Text>
                <Text style={[styles.flowActionHint, { color: theme.colors.textMuted }]}>
                  Set a monthly cap and restart with intent.
                </Text>
              </Pressable>
              <View style={styles.goalActionsRow}>
                <Pressable
                  onPress={() => setShowReactivationFlow(false)}
                  style={[styles.goalActionBtn, { borderColor: theme.colors.border }]}>
                  <Text style={{ color: theme.colors.text, fontWeight: '700' }}>Close</Text>
                </Pressable>
                <Pressable
                  onPress={handleSnoozeReactivation}
                  style={[styles.goalActionBtn, { backgroundColor: theme.colors.primary }]}>
                  <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Snooze 2 days</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
        <Modal
          visible={showCategoryPicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowCategoryPicker(false)}>
          <Pressable
            style={styles.categoryModalOverlay}
            onPress={() => setShowCategoryPicker(false)}>
            <Pressable
              onPress={() => {}}
              style={[
                styles.categoryModalCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}>
              <Text style={[styles.categoryModalTitle, { color: theme.colors.text }]}>Select category</Text>
              <ScrollView style={styles.categoryList} showsVerticalScrollIndicator={false}>
                {filterCategories.map(value => {
                  const selected = value === categoryFilter;
                  return (
                    <Pressable
                      key={value}
                      onPress={() => {
                        setCategoryFilter(value);
                        setShowCategoryPicker(false);
                      }}
                      style={[
                        styles.categoryListItem,
                        {
                          backgroundColor: selected ? theme.colors.primaryLight : 'transparent',
                        },
                      ]}>
                      <View
                        style={[
                          styles.radioOuter,
                          {
                            borderColor: selected ? theme.colors.primary : theme.colors.border,
                          },
                        ]}>
                        {selected ? <View style={[styles.radioInner, { backgroundColor: theme.colors.primary }]} /> : null}
                      </View>
                      <Text style={[styles.categoryListItemText, { color: selected ? theme.colors.primary : theme.colors.text }]}>
                        {value}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </Pressable>
          </Pressable>
        </Modal>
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
  goalsHeaderRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  goalAddText: {
    fontSize: 12,
    fontWeight: '700',
  },
  goalsList: {
    gap: spacing.sm,
  },
  goalCard: {
    padding: spacing.md,
  },
  goalRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  goalRightCluster: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  goalStatusPill: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  goalTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  goalMeta: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  goalBarTrack: {
    borderRadius: 999,
    height: 8,
    overflow: 'hidden',
  },
  goalBarFill: {
    borderRadius: 999,
    height: '100%',
  },
  engagementCard: {
    marginTop: spacing.lg,
  },
  reactivationCard: {
    marginTop: spacing.sm,
    padding: spacing.lg,
  },
  reactivationTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  reactivationHint: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  reactivationCta: {
    alignItems: 'center',
    borderRadius: 10,
    justifyContent: 'center',
    minHeight: 38,
    paddingHorizontal: spacing.md,
  },
  reactivationCtaText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  engagementTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  engagementTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  engagementScore: {
    fontSize: 13,
    fontWeight: '700',
  },
  engagementStreak: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  engagementHint: {
    fontSize: 13,
    lineHeight: 20,
  },
  emptyHint: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: spacing.sm,
  },
  searchWrap: {
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  clearBtn: {
    marginLeft: spacing.sm,
    paddingVertical: spacing.xs,
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  filterLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  segmentedWrap: {
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: spacing.sm,
    padding: 4,
  },
  segmentedItem: {
    alignItems: 'center',
    borderRadius: 9,
    flex: 1,
    justifyContent: 'center',
    minHeight: 34,
  },
  segmentedText: {
    fontSize: 12,
    fontWeight: '700',
  },
  categoryHeaderRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  filterScroll: {
    marginBottom: spacing.xs,
  },
  filterScrollContent: {
    gap: spacing.sm,
    paddingRight: spacing.sm,
  },
  filterChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  categoryChip: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  categoryDot: {
    borderRadius: 4,
    height: 8,
    marginRight: spacing.xs,
    width: 8,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  categorySelector: {
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    minHeight: 42,
    paddingHorizontal: spacing.md,
  },
  categorySelectorLeft: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  categorySelectorText: {
    fontSize: 13,
    fontWeight: '600',
  },
  categoryModalOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  categoryModalCard: {
    borderRadius: 14,
    borderWidth: 1,
    maxHeight: 420,
    padding: spacing.md,
    width: '100%',
  },
  categoryModalTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  goalFieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
    textTransform: 'uppercase',
  },
  goalChipsRow: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  goalChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  goalInput: {
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  goalActionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  goalActionBtn: {
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 40,
  },
  flowAction: {
    borderRadius: 10,
    borderWidth: 1,
    marginTop: spacing.sm,
    padding: spacing.md,
  },
  flowActionTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  flowActionHint: {
    fontSize: 12,
    marginTop: spacing.xs,
  },
  categoryList: {
    maxHeight: 320,
  },
  categoryListItem: {
    alignItems: 'center',
    borderRadius: 10,
    flexDirection: 'row',
    minHeight: 40,
    paddingHorizontal: spacing.sm,
  },
  categoryListItemText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
  radioOuter: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1.5,
    height: 16,
    justifyContent: 'center',
    width: 16,
  },
  radioInner: {
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  resetFiltersText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
