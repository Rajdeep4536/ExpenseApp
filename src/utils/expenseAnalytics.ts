import { colors } from '../theme/colors';
import { Expense } from '../types/expense';
import { parseExpenseDate, toExpenseDate } from './expenseDisplay';

type CategoryBreakdownItem = {
  name: string;
  amount: number;
  percentage: number;
  color: string;
};

type WeeklyDataItem = {
  amount: number;
  month: string;
};

const CATEGORY_COLORS = [
  colors.chart1,
  colors.chart2,
  colors.chart3,
  colors.chart4,
  colors.chart5,
];

const hashCategoryName = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

export const getStableCategoryColor = (categoryName: string) =>
  CATEGORY_COLORS[hashCategoryName(categoryName || 'Other') % CATEGORY_COLORS.length];

/** Integer percentages that sum to 100 (stable legend vs rounding drift). */
const normalizeDisplayPercentages = (amounts: number[], total: number): number[] => {
  if (total <= 0 || amounts.length === 0) {
    return amounts.map(() => 0);
  }

  const exact = amounts.map(amount => (amount / total) * 100);
  const floors = exact.map(value => Math.floor(value));
  const floorSum = floors.reduce((acc, value) => acc + value, 0);
  let remainder = 100 - floorSum;
  const order = exact
    .map((value, index) => ({ index, frac: value - floors[index] }))
    .sort((a, b) => b.frac - a.frac);
  const result = [...floors];

  for (let i = 0; i < remainder; i += 1) {
    result[order[i % order.length].index] += 1;
  }

  return result;
};

const getSortableExpenseTime = (expense: Expense) => {
  const parsedDate = parseExpenseDate(expense.date);

  if (!Number.isNaN(parsedDate.getTime())) {
    return parsedDate.getTime();
  }

  return expense.createdAt;
};

const sortByCreatedAtDesc = (left: Expense, right: Expense) =>
  getSortableExpenseTime(right) - getSortableExpenseTime(left);

export const sortExpensesByDate = (expenses: Expense[]) => [...expenses].sort(sortByCreatedAtDesc);

export const getTotalExpenses = (expenses: Expense[]) =>
  expenses.reduce((sum, expense) => sum + Math.max(expense.amount, 0), 0);

export const getCategoryBreakdown = (expenses: Expense[]): CategoryBreakdownItem[] => {
  const totalExpenses = getTotalExpenses(expenses);

  if (totalExpenses === 0) {
    return [];
  }

  const grouped = expenses.reduce<Record<string, number>>((result, expense) => {
    const key = expense.category || 'Other';
    result[key] = (result[key] ?? 0) + Math.max(expense.amount, 0);
    return result;
  }, {});

  const sorted = Object.entries(grouped).sort(
    ([, leftAmount], [, rightAmount]) => rightAmount - leftAmount,
  );
  const amounts = sorted.map(([, amount]) => amount);
  const percentages = normalizeDisplayPercentages(amounts, totalExpenses);

  return sorted.map(([name, amount], index) => ({
    name,
    amount,
    percentage: percentages[index] ?? 0,
    color: getStableCategoryColor(name),
  }));
};

export const getWeeklyData = (expenses: Expense[]): WeeklyDataItem[] => {
  const now = new Date();
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    date.setDate(now.getDate() - (6 - index));
    return {
      amount: 0,
      key: date.toISOString().slice(0, 10),
      month: date.toLocaleDateString('en-US', { weekday: 'short' }),
    };
  });

  const weeklyMap = new Map(days.map(day => [day.key, day]));

  expenses.forEach(expense => {
    const date = parseExpenseDate(expense.date);
    if (Number.isNaN(date.getTime())) {
      return;
    }

    date.setHours(0, 0, 0, 0);
    const key = toExpenseDate(date);
    const day = weeklyMap.get(key);

    if (day) {
      day.amount += Math.max(expense.amount, 0);
    }
  });

  return days.map(day => ({
    amount: day.amount,
    month: day.month,
  }));
};

export const getCurrentMonthExpenses = (expenses: Expense[]) => {
  const now = new Date();

  return expenses.reduce((sum, expense) => {
    const expenseDate = parseExpenseDate(expense.date);
    if (Number.isNaN(expenseDate.getTime())) {
      return sum;
    }

    const isCurrentMonth =
      expenseDate.getMonth() === now.getMonth() &&
      expenseDate.getFullYear() === now.getFullYear();

    return isCurrentMonth ? sum + Math.max(expense.amount, 0) : sum;
  }, 0);
};

export const getPreviousMonthExpenses = (expenses: Expense[]) => {
  const now = new Date();
  const previousMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
  const previousMonthYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();

  return expenses.reduce((sum, expense) => {
    const expenseDate = parseExpenseDate(expense.date);
    if (Number.isNaN(expenseDate.getTime())) {
      return sum;
    }

    const isPreviousMonth =
      expenseDate.getMonth() === previousMonth &&
      expenseDate.getFullYear() === previousMonthYear;

    return isPreviousMonth ? sum + Math.max(expense.amount, 0) : sum;
  }, 0);
};

export const getMonthOverMonthChange = (expenses: Expense[]) => {
  const currentMonthTotal = getCurrentMonthExpenses(expenses);
  const previousMonthTotal = getPreviousMonthExpenses(expenses);

  if (previousMonthTotal === 0) {
    return 0;
  }

  return Math.round(((currentMonthTotal - previousMonthTotal) / previousMonthTotal) * 100);
};

export const getDailyAverage = (expenses: Expense[]) => {
  const weeklyData = getWeeklyData(expenses);
  const total = weeklyData.reduce((sum, item) => sum + item.amount, 0);

  return Math.round(total / weeklyData.length);
};
