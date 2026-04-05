import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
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
import { CheckIcon, CloseIcon, PenIcon, TrashIcon } from '../components/icons/AppIcons';
import { editExpense, removeExpense, useExpenseStore } from '../store/expenseStore';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing } from '../theme/theme';
import { expenseCategories } from '../data/mockData';
import { Expense } from '../types/expense';
import { getTodayExpenseDate, MAX_SINGLE_EXPENSE_INR } from '../utils/expenseDisplay';

type EditExpenseRouteParams = {
  expenseId: string;
  expense?: Expense;
};

export function EditExpenseScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { theme } = useTheme();
  const { expense: routeExpense, expenseId } = route.params as EditExpenseRouteParams;
  const isStoreInitialized = useExpenseStore(store => store.initialized);
  const liveExpense = useExpenseStore(store =>
    store.expenses.find(item => item.id === expenseId) ?? store.recentExpenses.find(item => item.id === expenseId),
  );
  const expense = liveExpense ?? routeExpense ?? null;

  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!expense && !isStoreInitialized) {
      return;
    }

    if (!expense) {
      Alert.alert('Expense not found', 'This expense is no longer available.', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('Home'),
        },
      ]);
      return;
    }

    setAmount(String(expense.amount));
    setNote(expense.note);
    setDate(expense.date || getTodayExpenseDate());
    const categoryId =
      expenseCategories.find(category => category.name === expense.category)?.id ?? 'other';
    setSelectedCategory(categoryId);
  }, [expense, isStoreInitialized, navigation, routeExpense]);

  const amountError = useMemo(() => {
    const amountNum = Number(amount);
    if (amount.trim().length > 0 && !Number.isNaN(amountNum)) {
      if (amountNum > MAX_SINGLE_EXPENSE_INR) {
        return 'Maximum amount is ₹5,00,000';
      }
      if (amountNum <= 0) {
        return 'Amount must be greater than 0';
      }
    }
    return null;
  }, [amount]);

  const isReady = useMemo(() => {
    const amountNum = Number(amount);
    if (amount.trim().length === 0 || Number.isNaN(amountNum) || amountNum <= 0) {
      return false;
    }
    if (amountNum > MAX_SINGLE_EXPENSE_INR) {
      return false;
    }
    return Boolean(selectedCategory) && date.trim().length > 0;
  }, [amount, date, selectedCategory]);

  const handleSave = async () => {
    if (!isReady) {
      return;
    }

    const categoryName =
      expenseCategories.find(category => category.id === selectedCategory)?.name ?? 'Other';

    try {
      setIsSaving(true);
      await editExpense(expenseId, {
        amount: Number(amount),
        note,
        category: categoryName,
        date,
        paymentMethod: expense?.paymentMethod ?? 'UPI',
      });
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        navigation.goBack();
      }, 600);
    } catch {
      Alert.alert('Unable to save', 'Your changes could not be saved. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = () => {
    if (!expenseId) {
      return;
    }

    Alert.alert('Delete expense', 'This expense will be removed permanently.', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            setIsDeleting(true);
            await removeExpense(expenseId);
            navigation.navigate('Home');
          } catch {
            Alert.alert('Unable to delete', 'Your expense could not be deleted. Please try again.');
          } finally {
            setIsDeleting(false);
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        style={styles.keyboardRoot}>
        <AnimatedScreen preset="modal">
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <View style={styles.container}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Manage Expense</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Edit Expense</Text>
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

        <AppCard style={styles.amountCard}>
          <View style={styles.amountTitleRow}>
            <PenIcon color={theme.colors.primary} size={18} />
            <Text style={[styles.amountLabel, { color: theme.colors.textMuted }]}>Amount</Text>
          </View>
          <View style={styles.amountRow}>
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
            <Text style={[styles.amountError, { color: theme.colors.danger }]}>{amountError}</Text>
          ) : null}
        </AppCard>

        <View style={styles.section}>
          <SectionHeader title="Category" />
          <CategorySelector
            onSelectCategory={setSelectedCategory}
            selectedCategory={selectedCategory}
          />
        </View>

        <View style={styles.section}>
          <SectionHeader title="Date" />
          <ExpenseDatePicker onChange={setDate} value={date} />
        </View>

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
              { borderColor: theme.colors.danger, opacity: pressed ? 0.85 : 1 },
            ]}>
            <TrashIcon color={theme.colors.danger} size={18} />
            <Text style={[styles.deleteText, { color: theme.colors.danger }]}>
              {isDeleting ? 'Deleting...' : 'Delete Expense'}
            </Text>
          </Pressable>
        </View>
            </View>
          </ScrollView>
        </AnimatedScreen>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  keyboardRoot: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxxl * 2,
  },
  container: {
    flex: 1,
  },
  amountError: {
    fontSize: 12,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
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
    flexDirection: 'row',
    justifyContent: 'center',
  },
  currency: {
    fontSize: 36,
    fontWeight: '700',
    marginRight: spacing.sm,
  },
  amountInput: {
    fontSize: 36,
    fontWeight: '700',
    minWidth: 140,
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
    marginTop: 'auto',
    paddingBottom: spacing.xl,
    paddingTop: spacing.xl,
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
