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
import { expenseCategories } from '../data/mockData';
import { createExpense } from '../store/expenseStore';
import { radius, spacing } from '../theme/theme';
import { getTodayExpenseDate, MAX_SINGLE_EXPENSE_INR } from '../utils/expenseDisplay';

export function AddExpenseScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [date, setDate] = useState(getTodayExpenseDate());
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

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

    const categoryName = expenseCategories.find(category => category.id === selectedCategory)?.name ?? 'Other';

    try {
      setIsSaving(true);
      await createExpense({
        amount: Number(amount),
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
        setSaved(false);
        navigation.navigate('Home' as never);
      }, 900);
    } catch {
      Alert.alert('Unable to save', 'Your expense could not be saved. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };
  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        style={{ flex: 1 }}
      >
        <AnimatedScreen>
          <View style={styles.header}>
            <View>
              <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>New Expense</Text>
              <Text style={[styles.title, { color: theme.colors.text }]}>Add Expense</Text>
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
              <SectionHeader title="Enter Amount" />
              <Text style={[styles.amountLabel, { color: theme.colors.textMuted }]}>Enter Amount</Text>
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
            </AppCard>

            <View style={styles.section}>
              <SectionHeader title="Select Category" />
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
              <SectionHeader title="Notes (Optional)" />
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
            </View>

            <View style={styles.footer}>
              <PrimaryButton
                disabled={!isReady || isSaving}
                icon={saved ? <CheckIcon color={theme.colors.surface} size={18} /> : undefined}
                label={saved ? 'Saved!' : isSaving ? 'Saving...' : 'Save Expense'}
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
  header: {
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
    padding: spacing.xxl,
  },
  amountLabel: {
    fontSize: 12,
    marginBottom: spacing.sm,
    textAlign: 'center',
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
    minWidth: 128,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 12,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  section: {
    marginTop: spacing.lg,
  },
  scrollContent: {
    paddingBottom: spacing.xxxl * 2,
  },
  notesInput: {
    borderRadius: radius.md,
    borderWidth: 1,
    fontSize: 14,
    minHeight: 100,
    padding: spacing.lg,
  },
  footer: {
    marginBottom: spacing.lg,
    marginTop: 'auto',
    paddingTop: spacing.xl,
  },
});
