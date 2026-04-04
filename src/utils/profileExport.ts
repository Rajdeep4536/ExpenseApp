import { Expense } from '../types/expense';
import { formatExpenseDateLabel } from './expenseDisplay';

const escapeCsvValue = (value: string | number) => {
  const stringValue = String(value ?? '');

  if (/[,"\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
};

export const buildExpensesCsv = (expenses: Expense[]) => {
  const headers = ['Amount', 'Category', 'Note', 'Payment Method', 'Date'];
  const rows = expenses.map(expense => [
    expense.amount,
    expense.category,
    expense.note,
    expense.paymentMethod,
    formatExpenseDateLabel(expense.date),
  ]);

  return [headers, ...rows]
    .map(columns => columns.map(escapeCsvValue).join(','))
    .join('\n');
};
