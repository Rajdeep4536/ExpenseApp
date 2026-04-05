import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useRef } from 'react';
import { addExpense, deleteExpense, getAllExpenses, subscribeToRecentExpenses, updateExpense } from '../services/expenseService';
import { Expense, ExpenseInput, ExpenseUpdateInput } from '../types/expense';
import {
  getCategoryBreakdown,
  getCurrentMonthExpenses,
  getDailyAverage,
  getMonthOverMonthChange,
  getTotalExpenses,
  getWeeklyData,
  sortExpensesByDate,
} from '../utils/expenseAnalytics';

type ExpenseStoreState = {
  userId: string | null;
  expenses: Expense[];
  recentExpenses: Expense[];
  totalExpenses: number;
  currentMonthExpenses: number;
  categoryBreakdown: ReturnType<typeof getCategoryBreakdown>;
  weeklyData: ReturnType<typeof getWeeklyData>;
  dailyAverage: number;
  monthOverMonthChange: number;
  initialized: boolean;
  isHydrating: boolean;
  isRecentLoading: boolean;
  error: string | null;
};

const INITIAL_STATE: ExpenseStoreState = {
  userId: null,
  expenses: [],
  recentExpenses: [],
  totalExpenses: 0,
  currentMonthExpenses: 0,
  categoryBreakdown: [],
  weeklyData: [],
  dailyAverage: 0,
  monthOverMonthChange: 0,
  initialized: false,
  isHydrating: false,
  isRecentLoading: false,
  error: null,
};

const EXPENSE_CACHE_KEY_PREFIX = 'expense-store';
let state = INITIAL_STATE;
let hydratePromise: Promise<void> | null = null;
let recentSubscription: (() => void) | null = null;
const listeners = new Set<(newState: ExpenseStoreState) => void>();

const getExpenseCacheKey = (userId: string) => `${EXPENSE_CACHE_KEY_PREFIX}:${userId}`;

const emitChange = () => {
  listeners.forEach(listener => listener(state));
};

const getDerivedState = (expenses: Expense[]) => {
  const sortedExpenses = sortExpensesByDate(expenses);

  return {
    expenses: sortedExpenses,
    totalExpenses: getTotalExpenses(sortedExpenses),
    currentMonthExpenses: getCurrentMonthExpenses(sortedExpenses),
    categoryBreakdown: getCategoryBreakdown(sortedExpenses),
    weeklyData: getWeeklyData(sortedExpenses),
    dailyAverage: getDailyAverage(sortedExpenses),
    monthOverMonthChange: getMonthOverMonthChange(sortedExpenses),
  };
};

const persistExpensesCache = async (userId: string, expenses: Expense[]) => {
  try {
    await AsyncStorage.setItem(getExpenseCacheKey(userId), JSON.stringify(expenses));
  } catch (error) {
    console.warn('Failed to persist expense cache', error);
  }
};

const persistExpensesCacheInBackground = (userId: string, expenses: Expense[]) => {
  persistExpensesCache(userId, expenses).catch(() => {
    // persistExpensesCache already logs failures; this only avoids unhandled promises.
  });
};

const loadExpensesCache = async (userId: string) => {
  try {
    const rawCache = await AsyncStorage.getItem(getExpenseCacheKey(userId));

    if (!rawCache) {
      return [];
    }

    const parsedCache = JSON.parse(rawCache);

    if (!Array.isArray(parsedCache)) {
      return [];
    }

    return parsedCache.filter(
      expense =>
        expense &&
        typeof expense.id === 'string' &&
        typeof expense.userId === 'string' &&
        Number.isFinite(Number(expense.amount)),
    ) as Expense[];
  } catch (error) {
    console.warn('Failed to load expense cache', error);
    return [];
  }
};

const setState = (updater: Partial<ExpenseStoreState> | ((currentState: ExpenseStoreState) => ExpenseStoreState)) => {
  state =
    typeof updater === 'function'
      ? updater(state)
      : {
          ...state,
          ...updater,
        };

  emitChange();
};

const cleanupRecentSubscription = () => {
  if (recentSubscription) {
    recentSubscription();
    recentSubscription = null;
  }
};

const applyExpenseCollection = (expenses: Expense[]) => ({
  ...getDerivedState(expenses),
  initialized: true,
  isHydrating: false,
  error: null,
});

const replaceExpense = (expenses: Expense[], nextExpense: Expense) =>
  expenses.map(expense => (expense.id === nextExpense.id ? nextExpense : expense));

const removeExpenseById = (expenses: Expense[], expenseId: string) =>
  expenses.filter(expense => expense.id !== expenseId);

const areExpensesEqual = (left: Expense[], right: Expense[]) => {
  if (left.length !== right.length) {
    return false;
  }

  for (let index = 0; index < left.length; index += 1) {
    const leftExpense = left[index];
    const rightExpense = right[index];

    if (
      leftExpense.id !== rightExpense.id ||
      leftExpense.amount !== rightExpense.amount ||
      leftExpense.category !== rightExpense.category ||
      leftExpense.note !== rightExpense.note ||
      leftExpense.paymentMethod !== rightExpense.paymentMethod ||
      leftExpense.date !== rightExpense.date ||
      leftExpense.createdAt !== rightExpense.createdAt
    ) {
      return false;
    }
  }

  return true;
};

export const subscribe = (listener: (newState: ExpenseStoreState) => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const getExpenseStoreSnapshot = () => state;

export const useExpenseStore = <Selected,>(
  selector: (snapshot: ExpenseStoreState) => Selected,
) => {
  const selectorRef = useRef(selector);
  selectorRef.current = selector;

  const [selected, setSelected] = useState<Selected>(() => selector(state));

  useEffect(() => {
    const pick = (snap: ExpenseStoreState) => selectorRef.current(snap);

    setSelected(pick(state));

    const unsubscribe = subscribe((newState: ExpenseStoreState) => {
      const next = pick(newState);
      setSelected(prev => {
        if (JSON.stringify(prev) !== JSON.stringify(next)) {
          return next;
        }
        return prev;
      });
    });

    return unsubscribe;
  }, []);

  return selected;
};

const syncRecentExpenses = (recentExpenses: Expense[]) => {
  const nextRecentExpenses = sortExpensesByDate(recentExpenses);
  const mergedExpensesMap = new Map(state.expenses.map(expense => [expense.id, expense]));

  nextRecentExpenses.forEach(expense => {
    mergedExpensesMap.set(expense.id, expense);
  });

  const mergedExpenses = sortExpensesByDate(Array.from(mergedExpensesMap.values()));

  if (
    areExpensesEqual(state.recentExpenses, nextRecentExpenses) &&
    state.isRecentLoading === false &&
    state.error === null
  ) {
    return;
  }

  setState(currentState => ({
    ...currentState,
    ...getDerivedState(mergedExpenses),
    recentExpenses: nextRecentExpenses,
    isRecentLoading: false,
    error: null,
  }));

  if (state.userId) {
    persistExpensesCacheInBackground(state.userId, mergedExpenses);
  }
};

const hydrateExpenses = async (userId: string) => {
  setState(currentState => ({
    ...currentState,
    isHydrating: true,
    error: null,
  }));

  try {
    let lastVisible = null;
    let hasMore = true;
    const aggregatedExpenses: Expense[] = [];

    while (hasMore) {
      const page = await getAllExpenses(userId, 100, lastVisible);
      aggregatedExpenses.push(...page.expenses);
      lastVisible = page.lastVisible;
      hasMore = page.hasMore && Boolean(page.lastVisible);
    }

    setState(currentState => ({
      ...currentState,
      ...applyExpenseCollection(aggregatedExpenses),
    }));
    await persistExpensesCache(userId, aggregatedExpenses);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load expenses';

    setState(currentState => ({
      ...currentState,
      isHydrating: false,
      error: message,
    }));

    throw error;
  }
};

export const initializeExpenseStore = async (userId: string) => {
  if (state.userId !== userId) {
    cleanupRecentSubscription();
    const cachedExpenses = await loadExpensesCache(userId);
    state = {
      ...INITIAL_STATE,
      userId,
      ...getDerivedState(cachedExpenses),
      initialized: cachedExpenses.length > 0,
      isHydrating: true,
      isRecentLoading: true,
    };
    emitChange();
  }

  if (state.userId === userId && state.initialized && recentSubscription && !hydratePromise) {
    return;
  }

  if (!recentSubscription) {
    recentSubscription = subscribeToRecentExpenses(
      userId,
      syncRecentExpenses,
      error => {
        setState(currentState => ({
          ...currentState,
          isRecentLoading: false,
          error: error.message,
        }));
      },
    );
  }

  if (!hydratePromise) {
    hydratePromise = hydrateExpenses(userId).finally(() => {
      hydratePromise = null;
    });
  }

  await hydratePromise;
};

export const resetExpenseStore = () => {
  cleanupRecentSubscription();
  hydratePromise = null;
  state = INITIAL_STATE;
  emitChange();
};

export const createExpense = async (input: ExpenseInput) => {
  if (!state.userId) {
    throw new Error('User is not authenticated');
  }

  const userId = state.userId;
  const optimisticExpense: Expense = {
    id: `temp-${Date.now()}`,
    userId,
    amount: input.amount,
    category: input.category,
    note: input.note?.trim() ?? '',
    paymentMethod: input.paymentMethod?.trim() || 'UPI',
    date: input.date,
    createdAt: Date.now(),
  };

  const previousState = state;
  const optimisticExpenses = [optimisticExpense, ...state.expenses];
  const optimisticRecentExpenses = sortExpensesByDate([optimisticExpense, ...state.recentExpenses]).slice(0, 20);

  setState(currentState => ({
    ...currentState,
    ...getDerivedState(optimisticExpenses),
    recentExpenses: optimisticRecentExpenses,
  }));

  try {
    const savedExpense = await addExpense(userId, input);
    const reconciledExpenses = replaceExpense(getExpenseStoreSnapshot().expenses, {
      ...savedExpense,
      createdAt: optimisticExpense.createdAt,
    });
    const reconciledRecent = replaceExpense(getExpenseStoreSnapshot().recentExpenses, {
      ...savedExpense,
      createdAt: optimisticExpense.createdAt,
    });

    setState(currentState => ({
      ...currentState,
      ...getDerivedState(reconciledExpenses),
      recentExpenses: sortExpensesByDate(reconciledRecent).slice(0, 20),
    }));
    await persistExpensesCache(userId, reconciledExpenses);

    return savedExpense;
  } catch (error) {
    state = previousState;
    emitChange();
    throw error;
  }
};

export const editExpense = async (expenseId: string, updates: ExpenseUpdateInput) => {
  if (!state.userId) {
    throw new Error('User is not authenticated');
  }

  const previousState = state;
  const updatedExpenses = state.expenses.map(expense =>
    expense.id === expenseId
      ? {
          ...expense,
          ...updates,
          note: updates.note !== undefined ? updates.note.trim() : expense.note,
          paymentMethod:
            updates.paymentMethod !== undefined
              ? updates.paymentMethod.trim() || expense.paymentMethod
              : expense.paymentMethod,
          date: updates.date !== undefined ? updates.date : expense.date,
          amount: updates.amount !== undefined ? Number(updates.amount) : expense.amount,
        }
      : expense,
  );
  const updatedRecentExpenses = state.recentExpenses.map(expense =>
    expense.id === expenseId
      ? {
          ...expense,
          ...updates,
          note: updates.note !== undefined ? updates.note.trim() : expense.note,
          paymentMethod:
            updates.paymentMethod !== undefined
              ? updates.paymentMethod.trim() || expense.paymentMethod
              : expense.paymentMethod,
          date: updates.date !== undefined ? updates.date : expense.date,
          amount: updates.amount !== undefined ? Number(updates.amount) : expense.amount,
        }
      : expense,
  );

  setState(currentState => ({
    ...currentState,
    ...getDerivedState(updatedExpenses),
    recentExpenses: sortExpensesByDate(updatedRecentExpenses),
  }));

  try {
    await updateExpense(state.userId, expenseId, updates);
    await persistExpensesCache(state.userId, updatedExpenses);
  } catch (error) {
    state = previousState;
    emitChange();
    throw error;
  }
};

export const removeExpense = async (expenseId: string) => {
  if (!state.userId) {
    throw new Error('User is not authenticated');
  }

  const previousState = state;
  const updatedExpenses = removeExpenseById(state.expenses, expenseId);
  const updatedRecentExpenses = removeExpenseById(state.recentExpenses, expenseId);

  setState(currentState => ({
    ...currentState,
    ...getDerivedState(updatedExpenses),
    recentExpenses: updatedRecentExpenses,
  }));

  try {
    await deleteExpense(state.userId, expenseId);
    await persistExpensesCache(state.userId, updatedExpenses);
  } catch (error) {
    state = previousState;
    emitChange();
    throw error;
  }
};
