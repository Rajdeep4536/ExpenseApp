import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { AppCard } from '../components/AppCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { TrendingUpIcon, AlertCircleIcon, CheckIcon, WalletIcon } from '../components/icons/AppIcons';
import { updateCategoryBudgetLimit, updateMonthlyBudgetLimit } from '../services/profileService';
import { retryExpenseStoreSync, selectExpensesReady, useExpenseStore } from '../store/expenseStore';
import { EXPENSE_LOAD_FAILED_MESSAGE } from '../utils/expenseFirestoreErrors';
import { formatCurrency } from '../utils/currency';
import { spacing, radius } from '../theme/theme';
import { useUserProfile } from './profile/useUserProfile';
import { expenseCategories } from '../data/mockData';
import { useFeedback } from '../feedback/FeedbackProvider';
import { useNetworkGuard } from '../hooks/useNetworkGuard';

const DEFAULT_LIMIT = 50_000;

export function BudgetScreen() {
  const { theme } = useTheme();
  const { showError, showSuccess } = useFeedback();
  const { requireNetwork } = useNetworkGuard();
  const { profile, user } = useUserProfile();
  const expensesReady = useExpenseStore(selectExpensesReady);
  const expenseLoadError = useExpenseStore(store => store.error);
  const currentMonthExpenses = useExpenseStore(store => store.currentMonthExpenses);
  const categoryBreakdown = useExpenseStore(store => store.categoryBreakdown);
  const dailyAverage = useExpenseStore(store => store.dailyAverage);

  const savedLimit = profile?.monthlyBudgetLimit ?? DEFAULT_LIMIT;
  const [budgetDraft, setBudgetDraft] = useState(String(savedLimit));
  const [isSavingBudget, setIsSavingBudget] = useState(false);
  const [categoryDrafts, setCategoryDrafts] = useState<Record<string, string>>({});
  const [savingCategory, setSavingCategory] = useState<string | null>(null);

  useEffect(() => {
    setBudgetDraft(String(savedLimit));
  }, [savedLimit]);

  useEffect(() => {
    const next: Record<string, string> = {};
    const source = profile?.categoryBudgets ?? {};
    Object.entries(source).forEach(([name, value]) => {
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
        next[name] = String(Math.round(value));
      }
    });
    setCategoryDrafts(next);
  }, [profile?.categoryBudgets]);

  const monthlyLimit = useMemo(() => {
    const digits = budgetDraft.replace(/\D/g, '');
    const n = digits ? Number(digits) : savedLimit;
    return Number.isFinite(n) && n > 0 ? n : savedLimit;
  }, [budgetDraft, savedLimit]);

  const budgetUsed = useMemo(
    () =>
      expensesReady && monthlyLimit > 0 ? (currentMonthExpenses / monthlyLimit) * 100 : 0,
    [currentMonthExpenses, monthlyLimit, expensesReady],
  );

  const budgetRemaining = useMemo(
    () => expensesReady ? monthlyLimit - currentMonthExpenses : monthlyLimit,
    [currentMonthExpenses, monthlyLimit, expensesReady],
  );

  const isOverBudget = useMemo(
    () => expensesReady && currentMonthExpenses > monthlyLimit,
    [currentMonthExpenses, monthlyLimit, expensesReady],
  );

  const topSpendingCategory = useMemo(() => categoryBreakdown[0] ?? null, [categoryBreakdown]);

  const budgetCategoryNames = useMemo(() => {
    const names = new Set<string>();
    categoryBreakdown.forEach(row => names.add(row.name));
    Object.keys(profile?.categoryBudgets ?? {}).forEach(name => names.add(name));
    expenseCategories.forEach(c => names.add(c.name));
    return Array.from(names).sort((a, b) => {
      const aSpent = categoryBreakdown.find(x => x.name === a)?.amount ?? 0;
      const bSpent = categoryBreakdown.find(x => x.name === b)?.amount ?? 0;
      if (bSpent !== aSpent) {
        return bSpent - aSpent;
      }
      return a.localeCompare(b);
    });
  }, [categoryBreakdown, profile?.categoryBudgets]);

  const parsedDraftLimit = useMemo(() => {
    const digits = budgetDraft.replace(/\D/g, '');
    return digits ? Number(digits) : 0;
  }, [budgetDraft]);

  const canSaveBudget = useMemo(
    () =>
      Boolean(user) &&
      Number.isFinite(parsedDraftLimit) &&
      parsedDraftLimit >= 1_000 &&
      parsedDraftLimit <= 10_000_000 &&
      parsedDraftLimit !== savedLimit,
    [parsedDraftLimit, savedLimit, user],
  );

  const budgetStatus = useMemo(() => {
    if (expenseLoadError) {
      return {
        color: theme.colors.danger,
        icon: AlertCircleIcon,
        text: 'Could not load',
        description: EXPENSE_LOAD_FAILED_MESSAGE,
      };
    }
    if (!expensesReady) {
      return {
        color: theme.colors.textMuted,
        icon: CheckIcon,
        text: 'Loading',
        description: 'Fetching your spending from the cloud…',
      };
    }
    if (isOverBudget) {
      return {
        color: theme.colors.danger,
        icon: AlertCircleIcon,
        text: 'Over budget',
        description: "You've gone past this month's cap.",
      };
    }
    if (budgetUsed > 80) {
      return {
        color: theme.colors.warning,
        icon: AlertCircleIcon,
        text: 'Almost there',
        description: "You're close to your monthly limit.",
      };
    }
    return {
      color: theme.colors.success,
      icon: CheckIcon,
      text: 'On track',
      description: 'Nice — spending is within your plan.',
    };
  }, [
    budgetUsed,
    expensesReady,
    isOverBudget,
    theme.colors.danger,
    theme.colors.success,
    theme.colors.textMuted,
    theme.colors.warning,
    expenseLoadError,
  ]);

  const handleSaveBudget = useCallback(async () => {
    if (!user?.uid) {
      return;
    }
    if (!requireNetwork()) return;

    const digits = budgetDraft.replace(/\D/g, '');
    const value = digits ? Number(digits) : 0;

    if (!Number.isFinite(value) || value < 1_000) {
      showError('Budget should be at least Rs.1,000.');
      return;
    }
    if (value > 10_000_000) {
      showError('Please enter a smaller monthly budget.');
      return;
    }

    try {
      setIsSavingBudget(true);
      await updateMonthlyBudgetLimit(user.uid, value);
      showSuccess('Monthly budget updated.');
    } catch {
      showError('Unable to save right now. Please try again.');
    } finally {
      setIsSavingBudget(false);
    }
  }, [budgetDraft, requireNetwork, showError, showSuccess, user?.uid]);

  const handleSaveCategoryBudget = useCallback(async (category: string) => {
    if (!user?.uid) {
      return;
    }
    if (!requireNetwork()) return;
    const raw = categoryDrafts[category] ?? '';
    const digits = raw.replace(/\D/g, '');
    const value = digits ? Number(digits) : 0;

    if (!Number.isFinite(value) || value < 0 || value > 10_000_000) {
      showError('Category budget must be between Rs.0 and Rs.1,00,00,000.');
      return;
    }

    try {
      setSavingCategory(category);
      await updateCategoryBudgetLimit(user.uid, category, value);
      showSuccess(`${category} budget updated.`);
    } catch {
      showError('Unable to save right now. Please try again.');
    } finally {
      setSavingCategory(null);
    }
  }, [categoryDrafts, requireNetwork, showError, showSuccess, user?.uid]);

  const StatusIcon = budgetStatus.icon;

  return (
    <ScreenContainer>
      <AnimatedScreen>
        <View style={styles.header}>
          <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Budget</Text>
          <Text style={[styles.title, { color: theme.colors.text }]}>Monthly tracker</Text>
        </View>

        {expenseLoadError ? (
          <View style={styles.errorRow}>
            <Text style={[styles.syncNote, { color: theme.colors.textMuted }]}>
              {EXPENSE_LOAD_FAILED_MESSAGE}
            </Text>
            {user?.uid ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => retryExpenseStoreSync(user.uid)}
                style={({ pressed }) => [
                  styles.retryBtn,
                  { backgroundColor: pressed ? theme.colors.surfaceAlt : theme.colors.primary },
                ]}>
                <Text style={[styles.retryLabel, { color: '#FFFFFF' }]}>Try again</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {!expensesReady && !expenseLoadError ? (
          <Text style={[styles.syncNote, { color: theme.colors.textMuted }]}>
            Syncing spending data from Firestore…
          </Text>
        ) : null}

        <AppCard style={styles.budgetCard}>
          <View style={styles.budgetHeader}>
            <View style={styles.budgetInfo}>
              <Text style={[styles.budgetTitle, { color: theme.colors.text }]}>Monthly budget</Text>
              <Text style={[styles.budgetAmount, { color: theme.colors.textMuted }]}>
                {formatCurrency(monthlyLimit)}
              </Text>
            </View>
            <View style={[styles.statusIcon, { backgroundColor: `${budgetStatus.color}22` }]}>
              <StatusIcon color={budgetStatus.color} size={24} />
            </View>
          </View>

          <View style={styles.progressSection}>
            <View style={[styles.progressBar, { backgroundColor: theme.colors.surfaceAlt }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(budgetUsed, 100)}%`,
                    backgroundColor: isOverBudget
                      ? theme.colors.danger
                      : budgetUsed > 80
                        ? theme.colors.warning
                        : theme.colors.success,
                  },
                ]}
              />
            </View>
            <Text style={[styles.progressText, { color: theme.colors.textMuted }]}>
              {expensesReady ? `${budgetUsed.toFixed(1)}% used this month` : '—'}
            </Text>
          </View>

          <View style={styles.budgetDetails}>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.colors.textMuted }]}>Spent</Text>
              <Text style={[styles.detailValue, { color: theme.colors.text }]}>
                {expensesReady ? formatCurrency(currentMonthExpenses) : '—'}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.colors.textMuted }]}>
                {isOverBudget ? 'Over by' : 'Remaining'}
              </Text>
              <Text
                style={[
                  styles.detailValue,
                  { color: isOverBudget ? theme.colors.danger : theme.colors.success },
                ]}>
                {expensesReady ? formatCurrency(Math.abs(budgetRemaining)) : '—'}
              </Text>
            </View>
          </View>

          <View style={styles.statusSection}>
            <Text style={[styles.statusText, { color: budgetStatus.color }]}>{budgetStatus.text}</Text>
            <Text style={[styles.statusDescription, { color: theme.colors.textMuted }]}>
              {budgetStatus.description}
            </Text>
          </View>
        </AppCard>

        <AppCard style={styles.editCard}>
          <Text style={[styles.editTitle, { color: theme.colors.text }]}>Monthly limit (₹)</Text>
          <Text style={[styles.editHint, { color: theme.colors.textMuted }]}>
            Saved with your profile so it is there when you open HisabWise again.
          </Text>
          <TextInput
            editable={Boolean(user)}
            keyboardType="number-pad"
            onChangeText={text => setBudgetDraft(text.replace(/\D/g, ''))}
            placeholder="50000"
            placeholderTextColor={theme.colors.textMuted}
            style={[
              styles.budgetInput,
              {
                backgroundColor: theme.colors.surfaceAlt,
                borderColor: theme.colors.border,
                color: theme.colors.text,
              },
            ]}
            value={budgetDraft}
          />
          <PrimaryButton
            disabled={isSavingBudget || !canSaveBudget}
            label={isSavingBudget ? 'Saving...' : 'Save budget'}
            onPress={handleSaveBudget}
          />
        </AppCard>

        <View style={styles.section}>
          <SectionHeader title="Spending insights" />

          <AppCard style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <TrendingUpIcon color={theme.colors.primary} size={20} />
              <Text style={[styles.insightTitle, { color: theme.colors.text }]}>Top category</Text>
            </View>
            <Text style={[styles.insightValue, { color: theme.colors.text }]} numberOfLines={2}>
              {!expensesReady ? '—' : topSpendingCategory?.name || 'No data yet'}
            </Text>
            <Text style={[styles.insightDescription, { color: theme.colors.textMuted }]}>
              {!expensesReady
                ? 'Loading…'
                : topSpendingCategory
                  ? formatCurrency(topSpendingCategory.amount)
                  : 'Start tracking expenses to see trends.'}
            </Text>
          </AppCard>

          <AppCard style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <WalletIcon color={theme.colors.primary} size={20} />
              <Text style={[styles.insightTitle, { color: theme.colors.text }]}>Daily average</Text>
            </View>
            <Text style={[styles.insightValue, { color: theme.colors.text }]}>
              {expensesReady ? formatCurrency(dailyAverage) : '—'}
            </Text>
            <Text style={[styles.insightDescription, { color: theme.colors.textMuted }]}>
              Based on the last 7 days you logged
            </Text>
          </AppCard>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Category budgets" />
          <Text style={[styles.categoryHint, { color: theme.colors.textMuted }]}>
            Set per-category monthly caps to catch overspending earlier.
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScrollContent}>
            {budgetCategoryNames.map(name => {
            const spent = categoryBreakdown.find(x => x.name === name)?.amount ?? 0;
            const savedValue = profile?.categoryBudgets?.[name] ?? 0;
            const draftRaw = categoryDrafts[name] ?? String(savedValue);
            const draftValue = Number(draftRaw.replace(/\D/g, '') || '0');
            const over = spent > savedValue && savedValue > 0;
            const hasUnsavedChanges = draftValue !== savedValue;
            const canSaveCategory = Boolean(user) && Number.isFinite(draftValue) && draftValue >= 0 && draftValue <= 10_000_000 && draftValue !== savedValue;
            const isSavingThis = savingCategory === name;
            const showLimitMeta = savedValue > 0;
            return (
              <AppCard key={name} style={styles.categoryCard}>
                <View style={styles.categoryRow}>
                  <Text style={[styles.categoryName, { color: theme.colors.text }]}>{name}</Text>
                  <Text style={[styles.categorySpent, { color: over ? theme.colors.danger : theme.colors.textMuted }]}>
                    Spent: {formatCurrency(spent)}
                  </Text>
                </View>
                {showLimitMeta ? (
                  <Text style={[styles.categoryLimitMeta, { color: over ? theme.colors.danger : theme.colors.textMuted }]}>
                    Limit: {formatCurrency(savedValue)} {over ? ' • Over limit' : ''}
                  </Text>
                ) : (
                  <Text style={[styles.categoryLimitMeta, { color: theme.colors.textMuted }]}>
                    No limit set
                  </Text>
                )}
                {hasUnsavedChanges ? (
                  <Text style={[styles.unsavedMeta, { color: theme.colors.warning }]}>
                    Unsaved: {formatCurrency(draftValue)}
                  </Text>
                ) : null}
                <View style={styles.categoryInputRow}>
                  <TextInput
                    editable={Boolean(user) && !isSavingThis}
                    keyboardType="number-pad"
                    onChangeText={text =>
                      setCategoryDrafts(prev => ({ ...prev, [name]: text.replace(/\D/g, '') }))
                    }
                    placeholder="0"
                    placeholderTextColor={theme.colors.textMuted}
                    style={[
                      styles.categoryInput,
                      {
                        backgroundColor: theme.colors.surfaceAlt,
                        borderColor: theme.colors.border,
                        color: theme.colors.text,
                      },
                    ]}
                    value={draftRaw}
                  />
                  <Pressable
                    disabled={!canSaveCategory || isSavingThis}
                    onPress={() => handleSaveCategoryBudget(name)}
                    style={[
                      styles.categorySaveBtn,
                      {
                        backgroundColor:
                          !canSaveCategory || isSavingThis
                            ? theme.colors.surfaceAlt
                            : theme.colors.primary,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.categorySaveBtnText,
                        { color: !canSaveCategory || isSavingThis ? theme.colors.textMuted : '#FFFFFF' },
                      ]}>
                      {isSavingThis ? 'Saving...' : 'Save'}
                    </Text>
                  </Pressable>
                </View>
              </AppCard>
            );
            })}
          </ScrollView>
        </View>
      </AnimatedScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  errorRow: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  retryBtn: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  retryLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  syncNote: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: spacing.md,
  },
  header: {
    marginBottom: spacing.lg,
  },
  eyebrow: {
    fontSize: 14,
    fontWeight: '500',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  budgetCard: {
    marginBottom: spacing.lg,
    padding: spacing.xl,
  },
  budgetHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  budgetInfo: {
    flex: 1,
    minWidth: 0,
  },
  budgetTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  budgetAmount: {
    fontSize: 24,
    fontWeight: '700',
  },
  statusIcon: {
    alignItems: 'center',
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  progressSection: {
    marginBottom: spacing.lg,
  },
  progressBar: {
    borderRadius: 4,
    height: 8,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: 4,
    height: '100%',
  },
  progressText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: spacing.sm,
  },
  budgetDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  detailRow: {
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  statusSection: {
    alignItems: 'center',
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  statusDescription: {
    fontSize: 14,
    textAlign: 'center',
  },
  editCard: {
    marginBottom: spacing.lg,
    padding: spacing.xl,
  },
  editTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  editHint: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: spacing.md,
  },
  budgetInput: {
    borderRadius: radius.md,
    borderWidth: 1,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  section: {
    marginTop: spacing.lg,
  },
  insightCard: {
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  insightHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
  insightValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  insightDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  categoryHint: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: spacing.sm,
  },
  categoryCard: {
    marginRight: spacing.md,
    marginBottom: spacing.sm,
    padding: spacing.md,
    width: 250,
  },
  categoryScrollContent: {
    paddingBottom: spacing.sm,
    paddingRight: spacing.sm,
  },
  categoryRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '700',
  },
  categorySpent: {
    fontSize: 11,
    fontWeight: '600',
  },
  categoryLimitMeta: {
    fontSize: 11,
    marginBottom: spacing.sm,
  },
  unsavedMeta: {
    fontSize: 11,
    marginBottom: spacing.sm,
    fontWeight: '600',
  },
  categoryInputRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  categoryInput: {
    borderRadius: radius.md,
    borderWidth: 1,
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  categorySaveBtn: {
    borderRadius: radius.md,
    minHeight: 38,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categorySaveBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
