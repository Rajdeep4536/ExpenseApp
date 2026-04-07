import { Expense, Transaction } from '../types/expense';
import { formatExpenseDateLabel } from './expenseDisplay';

const escapeCsvValue = (value: string | number) => {
  const stringValue = String(value ?? '');

  // Prevent CSV formula injection: prefix cells starting with =, +, -, @ with a tab
  const needsFormulaEscape =
    typeof value === 'string' && /^[=+\-@\t\r]/.test(stringValue);

  const escaped = needsFormulaEscape ? `\t${stringValue}` : stringValue;

  if (/[,"\n\t]/.test(escaped)) {
    return `"${escaped.replace(/"/g, '""')}"`;
  }

  return escaped;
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

/** CSV aligned with product export spec: Date, Type, Category, Amount, Notes */
export const buildHisabWiseTransactionsCsv = (transactions: Transaction[]) => {
  const headers = ['Date', 'Type', 'Category', 'Amount', 'Notes'];
  const rows = transactions.map(t => {
    const amt = Number.isFinite(Number(t.amount)) ? Number(t.amount) : 0;
    const signed = t.type === 'income' ? amt : -Math.abs(amt);
    return [formatExpenseDateLabel(t.date), t.type, t.category, signed, t.note ?? ''];
  });

  return [headers, ...rows]
    .map(columns => columns.map(escapeCsvValue).join(','))
    .join('\n');
};
