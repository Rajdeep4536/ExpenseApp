import React, { memo, useCallback } from 'react';
import { FlatList, ListRenderItem, Pressable, StyleSheet, Text, View } from 'react-native';
import { Transaction } from '../types/expense';
import type { UserCategory } from '../types/category';
import { useTheme } from '../theme/ThemeContext';
import { formatExpenseDateLabel, getExpenseColor, getExpenseIcon } from '../utils/expenseDisplay';
import { EXPENSE_LOAD_FAILED_MESSAGE } from '../utils/expenseFirestoreErrors';
import { TransactionItem } from './TransactionItem';

type Props = {
  expenses: Transaction[];
  onPressExpense: (expense: Transaction) => void;
  /** First load from Firestore — do not show “No expenses yet” while true */
  loading?: boolean;
  /** Load failed — show friendly copy, not empty state */
  loadError?: boolean;
  onRetryLoad?: () => void;  /** Selection mode props */
  selectionMode?: boolean;
  selectedIds?: string[];
  onToggleSelection?: (expenseId: string) => void;
  onEnterSelectionMode?: (expenseId: string) => void;
  emptyText?: string;
  userCategories?: UserCategory[];
};

function ExpenseListComponent({
  expenses,
  onPressExpense,
  loading = false,
  loadError = false,
  onRetryLoad,
  selectionMode = false,
  selectedIds = [],
  onToggleSelection,
  onEnterSelectionMode,
  emptyText,
  userCategories,
}: Props) {
  const { theme } = useTheme();
  const selectedMap = React.useMemo(() => new Set(selectedIds), [selectedIds]);

  const keyExtractor = useCallback((item: Transaction) => item.id, []);

  const renderItem = useCallback<ListRenderItem<Transaction>>(
    ({ item, index }) => (
      <TransactionItem
        expenseId={item.id}
        amount={item.type === 'expense' ? -item.amount : item.amount}
        category={item.category}
        Icon={getExpenseIcon(item.category, item.type, userCategories)}
        index={index}
        merchantColor={getExpenseColor(item.category, item.type, userCategories)}
        name={item.note || item.category}
        onPressExpense={() => onPressExpense(item)}
        onToggleSelection={onToggleSelection}
        onEnterSelectionMode={onEnterSelectionMode}
        paymentMethod={item.paymentMethod}
        time={formatExpenseDateLabel(item.date)}
        isSelected={selectedMap.has(item.id)}
        selectionMode={selectionMode}
      />
    ),
    [onPressExpense, onToggleSelection, onEnterSelectionMode, selectedMap, selectionMode, userCategories],
  );

  if (loading) {
    return (
      <Text style={[styles.hintText, { color: theme.colors.textMuted }]}>Loading transactions…</Text>
    );
  }

  if (loadError) {
    return (
      <View style={styles.errorWrap}>
        <Text style={[styles.hintText, { color: theme.colors.textMuted }]}>{EXPENSE_LOAD_FAILED_MESSAGE}</Text>
        {onRetryLoad ? (
          <Pressable
            accessibilityRole="button"
            onPress={onRetryLoad}
            style={({ pressed }) => [
              styles.retryBtn,
              {
                backgroundColor: pressed ? theme.colors.surfaceAlt : theme.colors.primary,
              },
            ]}>
            <Text style={[styles.retryLabel, { color: '#FFFFFF' }]}>Try again</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  if (expenses.length === 0) {
    return (
      <Text style={[styles.hintText, { color: theme.colors.textMuted }]}>
        {emptyText ?? 'No transactions yet. Tap the + button to add your first one.'}
      </Text>
    );
  }

  return (
    <FlatList
      data={expenses}
      keyExtractor={keyExtractor}
      removeClippedSubviews
      renderItem={renderItem}
      scrollEnabled={false}
      showsVerticalScrollIndicator={false}
      windowSize={11}
      initialNumToRender={10}
      maxToRenderPerBatch={10}
      updateCellsBatchingPeriod={50}
      extraData={selectedIds}
    />
  );
}

export const ExpenseList = memo(ExpenseListComponent);

const styles = StyleSheet.create({
  errorWrap: {
    gap: 12,
  },
  hintText: {
    fontSize: 13,
    lineHeight: 20,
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
});
