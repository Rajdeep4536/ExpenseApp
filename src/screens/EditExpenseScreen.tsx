import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { AppCard } from '../components/AppCard';
import { CategorySelector } from '../components/CategorySelector';
import { ExpenseDatePicker } from '../components/ExpenseDatePicker';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { AlertDialog } from '../components/AlertDialog';
import { CheckIcon, CloseIcon, PenIcon, TrashIcon } from '../components/icons/AppIcons';
import { editExpense, removeExpense, useExpenseStore } from '../store/expenseStore';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing } from '../theme/theme';
import { Transaction } from '../types/expense';
import { getTodayExpenseDate, MAX_SINGLE_EXPENSE_INR } from '../utils/expenseDisplay';
import { useFeedback } from '../feedback/FeedbackProvider';
import { useUserCategories } from '../hooks/useUserCategories';
import { mergeCategories } from '../utils/categoryCatalog';
import { useNetworkGuard } from '../hooks/useNetworkGuard';

type EditExpenseRouteParams = {
  expenseId: string;
  expense: Transaction;
};

export function EditExpenseScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { theme } = useTheme();
  const { showError, showInfo, showSuccess } = useFeedback();
  const { requireNetwork } = useNetworkGuard();
  const { byType } = useUserCategories();

  // route.params is always current on every render when navigating with a Tab.Navigator.
  // Using it directly (not liveExpense from store) avoids stale closures in useExpenseStore
  // that only update on store emissions, not on expenseId changes.
  const params = (route.params ?? {}) as Partial<EditExpenseRouteParams>;
  const expenseId = params.expenseId ?? '';
  const routeExpense = params.expense ?? null;

  const isStoreInitialized = useExpenseStore(store => store.initialized);

  // Derived from routeExpense so they're always in sync with the current navigation
  const transactionType = routeExpense?.type ?? 'expense';
  const categories = useMemo(
    () => mergeCategories(transactionType, transactionType === 'income' ? byType.income : byType.expense),
    [byType.expense, byType.income, transactionType],
  );
  const typeLabel = transactionType === 'income' ? 'Income' : 'Expense';

  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Repopulate the form whenever we navigate to a different expense (expenseId changes).
  // Keying on expenseId (not expense?.id from a store lookup) ensures the effect re-runs
  // correctly even when the store hasn't emitted a change since the last navigation.
  useEffect(() => {
    if (!expenseId) return;

    if (!routeExpense) {
      // Only show "not found" after the store has finished loading
      if (!isStoreInitialized) return;
      showInfo('This transaction is no longer available.');
      navigation.navigate('Home');
      return;
    }

    setAmount(String(routeExpense.amount));
    setNote(routeExpense.note ?? '');
    setDate(routeExpense.date || getTodayExpenseDate());

    // Look up the category ID from the type-specific list first, then fall back to all
    const type = routeExpense.type ?? 'expense';
    const catList = mergeCategories(type, type === 'income' ? byType.income : byType.expense);
    const matchedId =
      catList.find(c => c.name === routeExpense.category)?.id ??
      'other';
    setSelectedCategory(matchedId);
  }, [byType.expense, byType.income, expenseId, isStoreInitialized, navigation, routeExpense, showInfo]); // eslint-disable-line react-hooks/exhaustive-deps

  const amountError = useMemo(() => {
    const n = Number(amount);
    if (amount.trim().length > 0 && !Number.isNaN(n)) {
      if (n > MAX_SINGLE_EXPENSE_INR) return 'Maximum amount is ₹5,00,000';
      if (n <= 0) return 'Amount must be greater than 0';
    }
    return null;
  }, [amount]);

  const isReady = useMemo(() => {
    const n = Number(amount);
    if (amount.trim().length === 0 || Number.isNaN(n) || n <= 0) return false;
    if (n > MAX_SINGLE_EXPENSE_INR) return false;
    return Boolean(selectedCategory) && date.trim().length > 0;
  }, [amount, date, selectedCategory]);

  const handleSave = async () => {
    if (!isReady || !expenseId) return;
    if (!requireNetwork()) return;

    const categoryName =
      categories.find(c => c.id === selectedCategory)?.name ?? 'Other';

    try {
      setIsSaving(true);
      await editExpense(expenseId, {
        amount: Number(amount),
        note: note.trim(),
        category: categoryName,
        date,
        paymentMethod: routeExpense?.paymentMethod ?? 'UPI',
      });
      setSaved(true);
      showSuccess('Transaction updated.');
      setTimeout(() => {
        setSaved(false);
        navigation.goBack();
      }, 600);
    } catch {
      showError('Unable to save changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = () => {
    if (!expenseId) return;
    setShowDeleteDialog(true);
  };

  const handleDelete = async () => {
    if (!requireNetwork()) return;
    try {
      setIsDeleting(true);
      await removeExpense(expenseId);
      setShowDeleteDialog(false);
      showSuccess('Transaction deleted.');
      navigation.navigate('Home');
    } catch {
      showError('Unable to delete transaction. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ScreenContainer>
      <AnimatedScreen preset="modal">
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>
              Manage {typeLabel}
            </Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Edit {typeLabel}
            </Text>
          </View>
          <Pressable
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.closeButton,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
              pressed && styles.closeButtonPressed,
            ]}>
            <CloseIcon color={theme.colors.text} size={18} />
          </Pressable>
        </View>

        {/* Amount */}
        <AppCard style={styles.amountCard}>
          <View style={styles.amountTitleRow}>
            <PenIcon color={theme.colors.primary} size={18} />
            <Text style={[styles.amountLabel, { color: theme.colors.textMuted }]}>
              Amount
            </Text>
          </View>
          <View style={[styles.amountRow, { borderBottomColor: theme.colors.border }]}>
            <Text style={[styles.currency, { color: theme.colors.text }]}>₹</Text>
            <TextInput
              keyboardType="number-pad"
              onChangeText={text => setAmount(text.replace(/[^0-9]/g, ''))}
              placeholder="0"
              placeholderTextColor={theme.colors.textMuted}
              style={[styles.amountInput, { color: theme.colors.text }]}
              value={amount}
            />
          </View>
          {amountError ? (
            <Text style={[styles.amountError, { color: theme.colors.danger }]}>
              {amountError}
            </Text>
          ) : null}
        </AppCard>

        {/* Category */}
        <View style={styles.section}>
          <SectionHeader title="Category" />
          <CategorySelector
            categories={categories}
            onSelectCategory={setSelectedCategory}
            selectedCategory={selectedCategory}
          />
        </View>

        {/* Date */}
        <View style={styles.section}>
          <SectionHeader title="Date" />
          <ExpenseDatePicker onChange={setDate} value={date} />
        </View>

        {/* Note */}
        <View style={styles.section}>
          <SectionHeader title="Note" />
          <TextInput
            multiline
            numberOfLines={4}
            onChangeText={setNote}
            placeholder="Add a note..."
            placeholderTextColor={theme.colors.textMuted}
            style={[
              styles.notesInput,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                color: theme.colors.text,
              },
            ]}
            textAlignVertical="top"
            value={note}
          />
        </View>

        {/* Footer actions */}
        <View style={styles.footer}>
          <PrimaryButton
            disabled={!isReady || isSaving || isDeleting}
            icon={saved ? <CheckIcon color={theme.colors.surface} size={18} /> : undefined}
            label={saved ? 'Saved!' : isSaving ? 'Saving...' : 'Save Changes'}
            onPress={handleSave}
            success={saved}
          />
          <Pressable
            disabled={isDeleting || isSaving}
            onPress={confirmDelete}
            style={({ pressed }) => [
              styles.deleteButton,
              {
                borderColor: theme.colors.danger,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <TrashIcon color={theme.colors.danger} size={18} />
            <Text style={[styles.deleteText, { color: theme.colors.danger }]}>
              {isDeleting ? 'Deleting...' : `Delete ${typeLabel}`}
            </Text>
          </Pressable>
        </View>
        <AlertDialog
          visible={showDeleteDialog}
          title="Delete transaction"
          message="This transaction will be removed permanently."
          confirmText={isDeleting ? 'Deleting...' : 'Delete'}
          cancelText="Cancel"
          destructive
          onConfirm={handleDelete}
          onCancel={() => !isDeleting && setShowDeleteDialog(false)}
        />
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
  closeButton: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  closeButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  amountCard: {
    padding: spacing.xl,
  },
  amountTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  amountLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  amountRow: {
    alignItems: 'center',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingBottom: spacing.sm,
  },
  currency: {
    fontSize: 36,
    fontWeight: '700',
    marginRight: spacing.sm,
  },
  amountInput: {
    flex: 1,
    fontSize: 36,
    fontWeight: '700',
    minWidth: 100,
    paddingVertical: 0,
    textAlign: 'center',
  },
  amountError: {
    fontSize: 12,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  section: {
    marginTop: spacing.lg,
  },
  notesInput: {
    borderRadius: radius.md,
    borderWidth: 1,
    fontSize: 14,
    minHeight: 120,
    padding: spacing.lg,
  },
  footer: {
    marginTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
  deleteButton: {
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    marginTop: spacing.md,
    minHeight: 54,
  },
  deleteText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
