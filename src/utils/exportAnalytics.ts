import { getCategoryBreakdown } from './expenseAnalytics';
import { parseExpenseDate } from './expenseDisplay';
import type { Transaction } from '../types/expense';

export type MonthlyExportRow = {
  monthKey: string;
  label: string;
  income: number;
  expense: number;
};

export type ExportAnalytics = {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  expenseBreakdown: ReturnType<typeof getCategoryBreakdown>;
  topExpenseCategory: { name: string; amount: number } | null;
  monthlyRows: MonthlyExportRow[];
};

const monthLabel = (monthKey: string) => {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) {
    return monthKey;
  }
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
};

export const computeExportAnalytics = (transactions: Transaction[]): ExportAnalytics => {
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Math.max(Number(t.amount) || 0, 0), 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Math.max(Number(t.amount) || 0, 0), 0);

  const expenseBreakdown = getCategoryBreakdown(transactions, 'expense');
  const topExpenseCategory =
    expenseBreakdown.length > 0
      ? { name: expenseBreakdown[0].name, amount: expenseBreakdown[0].amount }
      : null;

  const monthlyMap = new Map<string, { income: number; expense: number }>();

  for (const t of transactions) {
    const parsed = parseExpenseDate(t.date);
    if (Number.isNaN(parsed.getTime())) {
      continue;
    }
    const monthKey = `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}`;
    const row = monthlyMap.get(monthKey) ?? { income: 0, expense: 0 };
    const amt = Math.max(Number(t.amount) || 0, 0);
    if (t.type === 'income') {
      row.income += amt;
    } else {
      row.expense += amt;
    }
    monthlyMap.set(monthKey, row);
  }

  const monthlyRows: MonthlyExportRow[] = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, v]) => ({
      monthKey,
      label: monthLabel(monthKey),
      income: v.income,
      expense: v.expense,
    }));

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    expenseBreakdown,
    topExpenseCategory,
    monthlyRows,
  };
};
