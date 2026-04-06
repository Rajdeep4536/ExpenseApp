import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View, Alert, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { AppCard } from '../components/AppCard';
import { CategorySelector } from '../components/CategorySelector';
import { ExpenseDatePicker } from '../components/ExpenseDatePicker';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { CheckIcon, CloseIcon } from '../components/icons/AppIcons';
import { expenseCategories, incomeCategories } from '../data/mockData';
import { createTransaction } from '../store/expenseStore';
import { radius, spacing } from '../theme/theme';
import { getTodayExpenseDate, MAX_SINGLE_EXPENSE_INR } from '../utils/expenseDisplay';
import { TransactionType } from '../types/expense';

export function AddTransactionScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [date, setDate] = useState(getTodayExpenseDate());
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [transactionType, setTransactionType] = useState<TransactionType>('expense');

  const categories = useMemo(() => {
    return transactionType === 'expense' ? expenseCategories : incomeCategories;
  }, [transactionType]);

  const isReady = useMemo(
    () => {
      const amountNum = Number(amount);
      if (amount.trim().length === 0) return false;
      if (isNaN(amountNum) || amountNum <= 0) return false;
      if (amountNum > MAX_SINGLE_EXPENSE_INR) return false;
      return Boolean(selectedCategory) && date.trim().length > 0;
    },
    [amount, date, selectedCategory],
  );

  const amountError = useMemo(() => {
    const amountNum = Number(amount);
    if (amount.trim().length > 0 && !isNaN(amountNum)) {
      if (amountNum > MAX_SINGLE_EXPENSE_INR) {
        return 'Maximum amount is ₹5,00,000';
      }
      if (amountNum <= 0) {
        return 'Amount must be greater than 0';
      }
    }
    return null;
  }, [amount]);

  const handleSave = async () => {
    if (!isReady) {
      return;
    }

    const categoryName = categories.find(category => category.id === selectedCategory)?.name ?? 'Other';

    try {
      setIsSaving(true);
      await createTransaction({
        amount: Number(amount),
        type: transactionType,
        category: categoryName,
        note: notes,
        paymentMethod: 'UPI',
        date,
      });
      setSaved(true);
      setTimeout(() => {
        setAmount('');
        setNotes('');
        setDate(getTodayExpenseDate());
        setSelectedCategory(null);
        setTransactionType('expense');
        setSaved(false);
        navigation.navigate('Home' as never);
      }, 900);
    } catch {
      Alert.alert('Unable to save', 'Your transaction could not be saved. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };
  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        style={styles.keyboardAvoidingView}
      >
        <AnimatedScreen>
          <View style={styles.header}>
            <View>
              <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>New Transaction</Text>
              <Text style={[styles.title, { color: theme.colors.text }]}>Add Transaction</Text>
            </View>
            <Pressable
              onPress={() => navigation.navigate('Home' as never)}
              style={({ pressed }) => [styles.closeButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, pressed && styles.closeButtonPressed]}>
              <CloseIcon color={theme.colors.text} size={18} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <AppCard style={styles.section}>
              <SectionHeader title="What type of transaction is this?" />
              <View style={styles.typeToggle}>
                <Pressable
                  onPress={() => {
                    setTransactionType('expense');
                    setSelectedCategory(null); // Reset category when switching type
                  }}
                  style={({ pressed }) => [
                    styles.typeButton,
                    transactionType === 'expense' && styles.typeButtonActive,
                    { backgroundColor: transactionType === 'expense' ? theme.colors.danger : theme.colors.surface, borderColor: theme.colors.border },
                    pressed && styles.typeButtonPressed
                  ]}
                >
                  <Text style={[styles.typeButtonText, { color: transactionType === 'expense' ? theme.colors.surface : theme.colors.text }]}>
                    💸 Expense
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setTransactionType('income');
                    setSelectedCategory(null); // Reset category when switching type
                  }}
                  style={({ pressed }) => [
                    styles.typeButton,
                    transactionType === 'income' && styles.typeButtonActive,
                    { backgroundColor: transactionType === 'income' ? theme.colors.success : theme.colors.surface, borderColor: theme.colors.border },
                    pressed && styles.typeButtonPressed
                  ]}
                >
                  <Text style={[styles.typeButtonText, { color: transactionType === 'income' ? theme.colors.surface : theme.colors.text }]}>
                    💰 Income
                  </Text>
                </Pressable>
              </View>
            </AppCard>

            <AppCard style={styles.section}>
              <SectionHeader title="How much is this transaction?" />
              <View style={styles.amountContainer}>
                <Text style={[styles.amountLabel, { color: theme.colors.textMuted }]}>Enter the amount</Text>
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
                {amountError && (
                  <Text style={[styles.errorText, { color: theme.colors.danger }]}>
                    {amountError}
                  </Text>
                )}
              </View>
            </AppCard>

            <AppCard style={styles.section}>
              <SectionHeader title="What category does this belong to?" />
              <CategorySelector
                onSelectCategory={setSelectedCategory}
                selectedCategory={selectedCategory}
                categories={categories}
              />
            </AppCard>

            <AppCard style={styles.section}>
              <SectionHeader title="When did this happen?" />
              <ExpenseDatePicker onChange={setDate} value={date} />
            </AppCard>

            <AppCard style={styles.section}>
              <SectionHeader title="Any additional notes?" />
              <TextInput
                multiline
                numberOfLines={4}
                onChangeText={setNotes}
                placeholder="Add a note..."
                placeholderTextColor={theme.colors.textMuted}
                style={[styles.notesInput, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.text }]}
                textAlignVertical="top"
                value={notes}
              />
            </AppCard>

            <View style={styles.footer}>
              <PrimaryButton
                disabled={!isReady || isSaving}
                icon={saved ? <CheckIcon color={theme.colors.surface} size={18} /> : undefined}
                label={saved ? 'Saved!' : isSaving ? 'Saving...' : `Save ${transactionType === 'expense' ? 'Expense' : 'Income'}`}
                onPress={handleSave}
                success={saved}
              />
            </View>
          </ScrollView>
        </AnimatedScreen>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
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
  section: {
    marginBottom: spacing.xl,
  },
  scrollContent: {
    paddingBottom: spacing.xxxl,
  },
  amountContainer: {
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  amountRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  currency: {
    fontSize: 28,
    fontWeight: '700',
    marginRight: spacing.sm,
  },
  amountInput: {
    fontSize: 28,
    fontWeight: '700',
    minWidth: 120,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 12,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  notesInput: {
    borderRadius: radius.md,
    borderWidth: 1,
    fontSize: 16,
    minHeight: 120,
    padding: spacing.lg,
    textAlignVertical: 'top',
  },
  footer: {
    marginTop: spacing.xl,
  },
  typeToggle: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  typeButton: {
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  typeButtonActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  typeButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
