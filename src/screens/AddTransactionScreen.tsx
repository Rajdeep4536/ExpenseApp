import React, { useMemo, useState, useRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, Alert, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { AppCard } from '../components/AppCard';
import { CategorySelector } from '../components/CategorySelector';
import { ExpenseDatePicker } from '../components/ExpenseDatePicker';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { CheckIcon, CloseIcon, TrendingDownIcon, TrendingUpIcon } from '../components/icons/AppIcons';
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
  const scrollViewRef = useRef<ScrollView>(null);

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
    <ScreenContainer contentStyle={styles.contentContainer} scrollViewRef={scrollViewRef}>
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

          <View style={styles.pageContent}>
            <AppCard style={[styles.section]}>
              <SectionHeader title="What type of transaction is this?" />
              <View style={[styles.typeToggle, { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border }]}>
                <Pressable
                  onPress={() => {
                    setTransactionType('expense');
                    setSelectedCategory(null); // Reset category when switching type
                  }}
                  style={({ pressed }) => [
                    styles.typeButton,
                    transactionType === 'expense' && { backgroundColor: theme.colors.primary },
                    pressed && styles.typeButtonPressed
                  ]}
                >
                  <View style={styles.typeButtonLabel}>
                    <TrendingDownIcon color={transactionType === 'expense' ? theme.colors.surface : theme.colors.danger} size={18} />
                    <Text style={[styles.typeButtonText, { color: transactionType === 'expense' ? theme.colors.surface : theme.colors.text }]}>Expense</Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setTransactionType('income');
                    setSelectedCategory(null); // Reset category when switching type
                  }}
                  style={({ pressed }) => [
                    styles.typeButton,
                    transactionType === 'income' && { backgroundColor: theme.colors.primary },
                    pressed && styles.typeButtonPressed
                  ]}
                >
                  <View style={styles.typeButtonLabel}>
                    <TrendingUpIcon color={transactionType === 'income' ? theme.colors.surface : theme.colors.success} size={18} />
                    <Text style={[styles.typeButtonText, { color: transactionType === 'income' ? theme.colors.surface : theme.colors.text }]}>Income</Text>
                  </View>
                </Pressable>
              </View>
            </AppCard>
            <AppCard style={[styles.section]}>
              <SectionHeader title="How much is this transaction?" />
              <View style={styles.amountContainer}>
                <Text style={[styles.amountLabel, { color: theme.colors.textMuted }]}>Enter the amount</Text>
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
                {amountError && (
                  <Text style={[styles.errorText, { color: theme.colors.danger }]}>
                    {amountError}
                  </Text>
                )}
              </View>
            </AppCard>

            <AppCard style={[styles.section]}>
              <SectionHeader title="What category does this belong to?" />
              <CategorySelector
                onSelectCategory={setSelectedCategory}
                selectedCategory={selectedCategory}
                categories={categories}
              />
            </AppCard>

            <AppCard style={[styles.section]}>
              <SectionHeader title="When did this happen?" />
              <ExpenseDatePicker onChange={setDate} value={date} />
            </AppCard>

            <AppCard style={[styles.section]}>
              <SectionHeader title="Any additional notes?" />
              <TextInput
                multiline
                numberOfLines={4}
                onChangeText={setNotes}
                onFocus={() => {
                  // Scroll to the notes field when focused
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 100);
                }}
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
          </View>
        </AnimatedScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    flexGrow: 1,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.lg,
    paddingBottom: 120,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xxxl,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  closeButton: {
    alignItems: 'center',
    borderRadius: radius.xl,
    borderWidth: 1,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  closeButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  section: {
    marginBottom: spacing.xl,
  },
  pageContent: {
    paddingBottom: spacing.xxxl,
  },
  amountContainer: {
    alignItems: 'center',
    width: '100%',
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
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    width: '100%',
  },
  currency: {
    fontSize: 34,
    fontWeight: '700',
    marginRight: spacing.sm,
  },
  amountInput: {
    fontSize: 42,
    fontWeight: '700',
    flex: 1,
    minWidth: 100,
    textAlign: 'center',
    paddingVertical: 0,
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
    alignItems: 'center',
    marginTop: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  typeButton: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minHeight: 56,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  typeButtonPressed: {
    opacity: 0.8,
  },
  typeButtonLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
});
