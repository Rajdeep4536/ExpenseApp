import React, { memo, useCallback } from 'react';
import { FlatList, ListRenderItem, StyleSheet, Text } from 'react-native';
import { Expense } from '../types/expense';
import { useTheme } from '../theme/ThemeContext';
import { formatExpenseDateLabel, getExpenseColor, getExpenseIcon } from '../utils/expenseDisplay';
import { TransactionItem } from './TransactionItem';

type Props = {
  expenses: Expense[];
  onPressExpense: (expense: Expense) => void;
};

function ExpenseListComponent({ expenses, onPressExpense }: Props) {
  const { theme } = useTheme();

  const keyExtractor = useCallback((item: Expense) => item.id, []);

  const renderItem = useCallback<ListRenderItem<Expense>>(
    ({ item, index }) => (
      <TransactionItem
        amount={-item.amount}
        category={item.category}
        Icon={getExpenseIcon(item.category)}
        index={index}
        merchantColor={getExpenseColor(item.category)}
        name={item.note || item.category}
        onPress={() => onPressExpense(item)}
        paymentMethod={item.paymentMethod}
        time={formatExpenseDateLabel(item.date)}
      />
    ),
    [onPressExpense],
  );

  if (expenses.length === 0) {
    return (
      <Text style={[styles.emptyText, { color: theme.colors.textMuted }]}>
        No expenses yet. Add your first expense to get started.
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
      windowSize={5}
      initialNumToRender={10}
      maxToRenderPerBatch={10}
      updateCellsBatchingPeriod={50}
    />
  );
}

export const ExpenseList = memo(ExpenseListComponent);

const styles = StyleSheet.create({
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
  },
});
