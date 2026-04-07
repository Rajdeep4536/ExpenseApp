import React, { useMemo, useState, useRef } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { AppCard } from '../components/AppCard';
import { AlertDialog } from '../components/AlertDialog';
import { CategorySelector } from '../components/CategorySelector';
import { ExpenseDatePicker } from '../components/ExpenseDatePicker';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { CheckIcon, CloseIcon, TrendingDownIcon, TrendingUpIcon } from '../components/icons/AppIcons';
import { createTransaction } from '../store/expenseStore';
import { radius, spacing } from '../theme/theme';
import { getTodayExpenseDate, MAX_SINGLE_EXPENSE_INR } from '../utils/expenseDisplay';
import { TransactionType } from '../types/expense';
import { useFeedback } from '../feedback/FeedbackProvider';
import { useUserCategories } from '../hooks/useUserCategories';
import { iconOptions, mergeCategories } from '../utils/categoryCatalog';
import type { CategoryIconId } from '../types/category';
import type { SelectableCategory } from '../utils/categoryCatalog';
import { MAX_CUSTOM_CATEGORIES } from '../services/categoryService';
import { useNetworkGuard } from '../hooks/useNetworkGuard';

export function AddTransactionScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { showError, showSuccess } = useFeedback();
  const { requireNetwork } = useNetworkGuard();
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [date, setDate] = useState(getTodayExpenseDate());
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [transactionType, setTransactionType] = useState<TransactionType>('expense');
  const scrollViewRef = useRef<ScrollView>(null);
  const { items, byType, createCategory, removeCategory } = useUserCategories();
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryType, setNewCategoryType] = useState<TransactionType>('expense');
  const [newCategoryIcon, setNewCategoryIcon] = useState<CategoryIconId>('grid');
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [isDeletingCategory, setIsDeletingCategory] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<SelectableCategory | null>(null);

  const categories = useMemo(() => {
    return mergeCategories(
      transactionType,
      transactionType === 'expense' ? byType.expense : byType.income,
    );
  }, [byType.expense, byType.income, transactionType]);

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
    if (!requireNetwork()) {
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
      showSuccess(`${transactionType === 'expense' ? 'Expense' : 'Income'} saved successfully.`);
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
      showError('Unable to save. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateCategory = async () => {
    if (!requireNetwork()) return;
    if (items.length >= MAX_CUSTOM_CATEGORIES) {
      showError(`You can add up to ${MAX_CUSTOM_CATEGORIES} custom categories only.`);
      return;
    }

    const name = newCategoryName.trim().replace(/\s+/g, ' ');
    if (!name) {
      showError('Category name is required.');
      return;
    }
    try {
      setIsSavingCategory(true);
      const created = await createCategory({
        name,
        type: newCategoryType,
        icon: newCategoryIcon,
      });
      setShowAddCategoryModal(false);
      setNewCategoryName('');
      setNewCategoryIcon('grid');
      setTransactionType(created.type);
      setSelectedCategory(`custom:${created.id}`);
      showSuccess(`Category "${created.name}" added.`);
    } catch (e: any) {
      if (e?.message === 'CATEGORY_ALREADY_EXISTS') {
        showError('Category with this name already exists for this type.');
      } else if (e?.message === 'CATEGORY_LIMIT_REACHED') {
        showError(`You can add up to ${MAX_CUSTOM_CATEGORIES} custom categories only.`);
      } else {
        showError('Unable to create category right now. Please try again.');
      }
    } finally {
      setIsSavingCategory(false);
    }
  };

  const getCustomCategoryDocId = (categoryId: string) =>
    categoryId.startsWith('custom:') ? categoryId.replace('custom:', '') : null;

  const handleDeleteCategory = async () => {
    if (!requireNetwork()) return;
    if (!categoryToDelete) return;
    const docId = getCustomCategoryDocId(categoryToDelete.id);
    if (!docId) {
      setCategoryToDelete(null);
      return;
    }

    try {
      setIsDeletingCategory(true);
      await removeCategory(docId);
      if (selectedCategory === categoryToDelete.id) {
        setSelectedCategory(null);
      }
      showSuccess(`Category "${categoryToDelete.name}" deleted.`);
      setCategoryToDelete(null);
    } catch {
      showError('Unable to delete category right now. Please try again.');
    } finally {
      setIsDeletingCategory(false);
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
                    transactionType === 'expense' && {
                      backgroundColor: theme.colors.primary,
                      borderColor: theme.colors.primary,
                      borderWidth: 1.5,
                    },
                    pressed && styles.typeButtonPressed
                  ]}
                >
                  <View style={styles.typeButtonLabel}>
                    <TrendingDownIcon
                      color={transactionType === 'expense' ? '#FFFFFF' : theme.colors.danger}
                      size={18}
                    />
                    <Text style={[styles.typeButtonText, { color: transactionType === 'expense' ? '#FFFFFF' : theme.colors.text }]}>Expense</Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setTransactionType('income');
                    setSelectedCategory(null); // Reset category when switching type
                  }}
                  style={({ pressed }) => [
                    styles.typeButton,
                    transactionType === 'income' && {
                      backgroundColor: theme.colors.primary,
                      borderColor: theme.colors.primary,
                      borderWidth: 1.5,
                    },
                    pressed && styles.typeButtonPressed
                  ]}
                >
                  <View style={styles.typeButtonLabel}>
                    <TrendingUpIcon
                      color={transactionType === 'income' ? '#FFFFFF' : theme.colors.success}
                      size={18}
                    />
                    <Text style={[styles.typeButtonText, { color: transactionType === 'income' ? '#FFFFFF' : theme.colors.text }]}>Income</Text>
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
                onRequestDeleteCategory={(cat) => setCategoryToDelete(cat as SelectableCategory)}
                onPressAddCategory={() => {
                  if (items.length >= MAX_CUSTOM_CATEGORIES) {
                    showError(`Category limit reached (${MAX_CUSTOM_CATEGORIES}). Delete one to add another.`);
                    return;
                  }
                  setNewCategoryType(transactionType);
                  setShowAddCategoryModal(true);
                }}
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
        <Modal
          visible={showAddCategoryModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAddCategoryModal(false)}>
          <Pressable style={styles.modalOverlay} onPress={() => setShowAddCategoryModal(false)}>
            <Pressable
              onPress={() => {}}
              style={[
                styles.modalCard,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
              ]}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Add Category</Text>
              <TextInput
                value={newCategoryName}
                onChangeText={setNewCategoryName}
                placeholder="Category name"
                placeholderTextColor={theme.colors.textMuted}
                style={[
                  styles.modalInput,
                  { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceAlt },
                ]}
              />
              <Text style={[styles.modalSectionLabel, { color: theme.colors.textMuted }]}>Type</Text>
              <View style={[styles.modalTypeRow, { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border }]}>
                {(['expense', 'income'] as const).map(type => {
                  const selected = newCategoryType === type;
                  return (
                    <Pressable
                      key={type}
                      onPress={() => setNewCategoryType(type)}
                      style={[
                        styles.modalTypeBtn,
                        selected
                          ? {
                              backgroundColor: theme.colors.primary,
                              borderColor: theme.colors.primary,
                              borderWidth: 1.5,
                            }
                          : null,
                      ]}>
                      <Text style={[styles.modalTypeText, { color: selected ? '#FFFFFF' : theme.colors.text }]}>
                        {type === 'expense' ? 'Expense' : 'Income'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={[styles.modalSectionLabel, { color: theme.colors.textMuted }]}>Icon</Text>
              <View style={styles.iconGrid}>
                {iconOptions.map(option => {
                  const selected = newCategoryIcon === option.id;
                  return (
                    <Pressable
                      key={option.id}
                      onPress={() => setNewCategoryIcon(option.id)}
                      style={[
                        styles.iconCell,
                        {
                          backgroundColor: selected ? theme.colors.primary : theme.colors.surfaceAlt,
                          borderColor: selected ? theme.colors.primary : theme.colors.border,
                          borderWidth: selected ? 1.5 : 1,
                        },
                      ]}>
                      <option.Icon
                        size={16}
                        color={selected ? '#FFFFFF' : theme.colors.textMuted}
                      />
                    </Pressable>
                  );
                })}
              </View>
              <View style={styles.modalActionRow}>
                <Pressable
                  style={[styles.modalActionBtn, { borderColor: theme.colors.border }]}
                  onPress={() => setShowAddCategoryModal(false)}>
                  <Text style={[styles.modalActionText, { color: theme.colors.text }]}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={[styles.modalActionBtn, { backgroundColor: theme.colors.primary }]}
                  disabled={isSavingCategory}
                  onPress={handleCreateCategory}>
                  <Text style={[styles.modalActionText, { color: '#FFFFFF' }]}>{isSavingCategory ? 'Saving...' : 'Save'}</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
        <AlertDialog
          visible={Boolean(categoryToDelete)}
          title="Delete custom category?"
          message={
            categoryToDelete
              ? `This will remove "${categoryToDelete.name}" from your custom categories.`
              : ''
          }
          confirmText={isDeletingCategory ? 'Deleting...' : 'Delete'}
          cancelText="Cancel"
          destructive
          onCancel={() => {
            if (!isDeletingCategory) {
              setCategoryToDelete(null);
            }
          }}
          onConfirm={handleDeleteCategory}
        />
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
    borderRadius: radius.lg,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  modalInput: {
    borderRadius: radius.md,
    borderWidth: 1,
    fontSize: 14,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  modalSectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  modalTypeRow: {
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: spacing.md,
    padding: 4,
  },
  modalTypeBtn: {
    alignItems: 'center',
    borderRadius: radius.md,
    flex: 1,
    minHeight: 36,
    justifyContent: 'center',
  },
  modalTypeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  iconCell: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  modalActionBtn: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 42,
  },
  modalActionText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
