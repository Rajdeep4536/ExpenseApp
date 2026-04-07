import { Transaction } from '../types/expense';

export type MonthlyStoryData = {
  monthLabel: string;
  totalExpense: number;
  totalIncome: number;
  net: number;
  topCategory: string;
  topCategoryAmount: number;
  txCount: number;
  saveRate: number;
};

const monthLabel = (date = new Date()) =>
  date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

export const buildMonthlyStoryData = (transactions: Transaction[]): MonthlyStoryData => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  let totalExpense = 0;
  let totalIncome = 0;
  let txCount = 0;
  const byCategory: Record<string, number> = {};

  for (const tx of transactions) {
    const d = new Date(tx.date);
    if (Number.isNaN(d.getTime()) || d.getFullYear() !== year || d.getMonth() !== month) {
      continue;
    }
    txCount += 1;
    if (tx.type === 'income') {
      totalIncome += tx.amount;
    } else {
      totalExpense += tx.amount;
      byCategory[tx.category] = (byCategory[tx.category] ?? 0) + tx.amount;
    }
  }

  const topEntry = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];
  const topCategory = topEntry?.[0] ?? 'No major category yet';
  const topCategoryAmount = topEntry?.[1] ?? 0;
  const net = totalIncome - totalExpense;
  const saveRate = totalIncome > 0 ? Math.max(0, Math.min(100, Math.round((net / totalIncome) * 100))) : 0;

  return {
    monthLabel: monthLabel(now),
    totalExpense,
    totalIncome,
    net,
    topCategory,
    topCategoryAmount,
    txCount,
    saveRate,
  };
};

export const buildMonthlyStoryShareText = (name: string, data: MonthlyStoryData) => {
  const prefix = name?.trim() ? `${name.trim()}'s` : 'My';
  return [
    `${prefix} HisabWise Money Story - ${data.monthLabel}`,
    '',
    `- Income: Rs ${Math.round(data.totalIncome).toLocaleString('en-IN')}`,
    `- Expense: Rs ${Math.round(data.totalExpense).toLocaleString('en-IN')}`,
    `- Net: Rs ${Math.round(data.net).toLocaleString('en-IN')}`,
    `- Top category: ${data.topCategory} (Rs ${Math.round(data.topCategoryAmount).toLocaleString('en-IN')})`,
    `- Transactions logged: ${data.txCount}`,
    `- Save rate: ${data.saveRate}%`,
    '',
    'Track smarter with HisabWise.',
  ].join('\n');
};
