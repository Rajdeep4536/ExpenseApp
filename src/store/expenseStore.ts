import { useState, useEffect, useRef } from 'react';
import {
  deleteExpense,
  subscribeToUserExpenses,
  updateExpense,
  addTransaction,
} from '../services/expenseService';
import { Expense, ExpenseInput, ExpenseUpdateInput, Transaction, TransactionInput } from '../types/expense';
import {
  getCategoryBreakdown,
  getCurrentMonthExpenses,
  getCurrentMonthIncome,
  getCurrentMonthBalance,
  getDailyAverage,
  getMonthOverMonthChange,
  getPreviousMonthExpenses,
  getTotalExpenses,
  getWeeklyData,
  sortExpensesByDate,
} from '../utils/expenseAnalytics';
import { parseExpenseDate } from '../utils/expenseDisplay';
import { logAndNormalizeExpenseLoadError } from '../utils/expenseFirestoreErrors';
import { markTransactionLogged } from '../services/profileService';
import { syncGoalsProgress } from '../services/goalService';

type ExpenseStoreState = {
  userId: string | null;
  expenses: Transaction[];
  recentExpenses: Transaction[];
  totalExpenses: number;
  currentMonthExpenses: number;
  currentMonthIncome: number;
  currentMonthBalance: number;
  latestExpenseAtMs: number;
  categoryBreakdown: ReturnType<typeof getCategoryBreakdown>;
  weeklyData: ReturnType<typeof getWeeklyData>;
  dailyAverage: number;
  monthOverMonthChange: number;
  previousMonthExpenses: number;
  /** At least one Firestore snapshot has been applied for the current user */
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
  currentMonthIncome: 0,
  currentMonthBalance: 0,
  latestExpenseAtMs: 0,
  categoryBreakdown: [],
  weeklyData: [],
  dailyAverage: 0,
  monthOverMonthChange: 0,
  previousMonthExpenses: 0,
  initialized: false,
  isHydrating: false,
  isRecentLoading: false,
  error: null,
};

const computeLatestExpenseAtMs = (expenses: Expense[]): number => {
  let max = 0;
  for (const expense of expenses) {
    try {
      const t = parseExpenseDate(expense.date).getTime();
      if (!Number.isNaN(t)) {
        max = Math.max(max, t);
      }
    } catch {
      const fallback = Number(expense.createdAt);
      if (Number.isFinite(fallback)) {
        max = Math.max(max, fallback);
      }
    }
  }
  return max;
};

/** Kept in sync with `subscribeToUserExpenses` recent window in UI */
export const RECENT_EXPENSES_WINDOW = 20;

let state = INITIAL_STATE;
let expensesUnsubscribe: (() => void) | null = null;
const listeners = new Set<(newState: ExpenseStoreState) => void>();

const emitChange = () => {
  listeners.forEach(listener => listener(state));
};

const emptyDerived = () => ({
  expenses: [] as Transaction[],
  totalExpenses: 0,
  currentMonthExpenses: 0,
  currentMonthIncome: 0,
  currentMonthBalance: 0,
  latestExpenseAtMs: 0,
  categoryBreakdown: getCategoryBreakdown([]),
  weeklyData: getWeeklyData([]),
  dailyAverage: 0,
  monthOverMonthChange: 0,
  previousMonthExpenses: 0,
});

const getDerivedState = (transactions: Transaction[]) => {
  const safe = Array.isArray(transactions) ? transactions : [];

  try {
    const sortedTransactions = sortExpensesByDate(safe);

    return {
      expenses: sortedTransactions,
      totalExpenses: getTotalExpenses(sortedTransactions),
      currentMonthExpenses: getCurrentMonthExpenses(sortedTransactions),
      currentMonthIncome: getCurrentMonthIncome(sortedTransactions),
      currentMonthBalance: getCurrentMonthBalance(sortedTransactions),
      latestExpenseAtMs: computeLatestExpenseAtMs(sortedTransactions),
      categoryBreakdown: getCategoryBreakdown(sortedTransactions),
      weeklyData: getWeeklyData(sortedTransactions),
      dailyAverage: getDailyAverage(sortedTransactions),
      monthOverMonthChange: getMonthOverMonthChange(sortedTransactions),
      previousMonthExpenses: getPreviousMonthExpenses(sortedTransactions),
    };
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][expenseStore] getDerivedState failed', e);
    }
    return emptyDerived();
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

const cleanupExpensesSubscription = () => {
  if (expensesUnsubscribe) {
    expensesUnsubscribe();
    expensesUnsubscribe = null;
  }
};

const applyExpenseCollection = (expenses: Expense[]) => {
  const safe = Array.isArray(expenses) ? expenses : [];
  // Convert Expense[] to Transaction[] for backward compatibility
  const transactions: Transaction[] = safe.map(expense => ({
    ...expense,
    type: (expense as any).type || 'expense', // Default to 'expense' for backward compatibility
  }));
  let sorted: Transaction[];
  try {
    sorted = sortExpensesByDate(transactions);
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][expenseStore] applyExpenseCollection sort failed', e);
    }
    sorted = [];
  }

  return {
    ...getDerivedState(transactions),
    recentExpenses: sorted.slice(0, RECENT_EXPENSES_WINDOW),
    initialized: true,
    isHydrating: false,
    isRecentLoading: false,
    error: null,
  };
};

const replaceExpense = (transactions: Transaction[], nextTransaction: Transaction) =>
  transactions.map(transaction => (transaction.id === nextTransaction.id ? nextTransaction : transaction));

const removeExpenseById = (transactions: Transaction[], transactionId: string) =>
  transactions.filter(transaction => transaction.id !== transactionId);

export const subscribe = (listener: (newState: ExpenseStoreState) => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const getExpenseStoreSnapshot = () => state;

/** True after the first successful Firestore snapshot for this session (use for analytics / UI). */
export const selectExpensesReady = (s: ExpenseStoreState) =>
  Boolean(s.userId && s.initialized && !s.isHydrating && !s.error);

/** First snapshot received OR listener failed — safe to leave global loading gate. */
export const selectExpensesSettled = (s: ExpenseStoreState) =>
  Boolean(s.userId && (s.initialized || Boolean(s.error)));

export const useExpenseStore = <Selected,>(selector: (snapshot: ExpenseStoreState) => Selected) => {
  const selectorRef = useRef(selector);
  selectorRef.current = selector;

  const [selected, setSelected] = useState<Selected>(() => selector(state));

  useEffect(() => {
    const pick = (snap: ExpenseStoreState) => selectorRef.current(snap);

    setSelected(pick(state));

    const unsubscribe = subscribe((newState: ExpenseStoreState) => {
      const next = pick(newState);
      setSelected(prev => {
        if (Object.is(prev, next)) {
          return prev;
        }
        const pt = typeof prev;
        const nt = typeof next;
        if (pt === 'number' && nt === 'number' && prev === next) {
          return prev;
        }
        if (pt === 'boolean' && nt === 'boolean' && prev === next) {
          return prev;
        }
        if (pt === 'string' && nt === 'string' && prev === next) {
          return prev;
        }
        try {
          if (JSON.stringify(prev) !== JSON.stringify(next)) {
            return next;
          }
        } catch {
          return next;
        }
        return prev;
      });
    });

    return unsubscribe;
  }, []);

  return selected;
};

export const initializeExpenseStore = async (userId: string) => {
  if (!userId.trim()) {
    return;
  }

  if (state.userId !== userId) {
    cleanupExpensesSubscription();
    state = {
      ...INITIAL_STATE,
      userId,
      isHydrating: true,
      isRecentLoading: true,
      initialized: false,
      error: null,
    };
    emitChange();
    if (__DEV__) {
      console.log('[HisabWise][Expenses] Store reset; waiting for Firestore — userId=', userId);
    }
  }

  if (state.userId === userId && state.initialized && expensesUnsubscribe) {
    return;
  }

  if (!expensesUnsubscribe) {
    expensesUnsubscribe = subscribeToUserExpenses(
      userId,
      expenses => {
        if (__DEV__) {
          console.log(
            '[HisabWise][Expenses] Snapshot applied — userId=',
            userId,
            'count=',
            expenses.length,
          );
        }
        setState(current => ({
          ...current,
          ...applyExpenseCollection(expenses),
        }));
      },
      err => {
        cleanupExpensesSubscription();
        const friendly = logAndNormalizeExpenseLoadError('onSnapshot', err);
        setState(current => ({
          ...current,
          isHydrating: false,
          isRecentLoading: false,
          initialized: false,
          error: friendly,
        }));
      },
    );
  }
};

/**
 * After a load failure, tear down the dead listener and subscribe again (e.g. user taps Retry).
 */
export const retryExpenseStoreSync = (userId: string) => {
  if (!userId.trim()) {
    return;
  }
  if (state.userId !== userId) {
    return;
  }
  cleanupExpensesSubscription();
  setState({
    ...state,
    isHydrating: true,
    isRecentLoading: true,
    initialized: false,
    error: null,
  });
  void initializeExpenseStore(userId);
};

export const resetExpenseStore = () => {
  cleanupExpensesSubscription();
  state = INITIAL_STATE;
  emitChange();
  if (__DEV__) {
    console.log('[HisabWise][Expenses] Local store cleared (logout)');
  }
};

export const createExpense = async (input: ExpenseInput) => {
  // For backward compatibility, create a transaction with type 'expense'
  return createTransaction({ ...input, type: 'expense' });
};

export const createTransaction = async (input: TransactionInput) => {
  if (!state.userId) {
    throw new Error('User is not authenticated');
  }

  const userId = state.userId;
  const optimisticTransaction: Transaction = {
    id: `temp-${Date.now()}`,
    userId,
    amount: input.amount,
    type: input.type,
    category: input.category,
    note: input.note?.trim() ?? '',
    paymentMethod: input.paymentMethod?.trim() || 'UPI',
    date: input.date,
    createdAt: Date.now(),
  };

  const previousState = state;
  const optimisticTransactions = [optimisticTransaction, ...state.expenses];
  const optimisticRecentTransactions = sortExpensesByDate([optimisticTransaction, ...state.recentExpenses]).slice(
    0,
    RECENT_EXPENSES_WINDOW,
  );

  setState(currentState => ({
    ...currentState,
    ...getDerivedState(optimisticTransactions),
    recentExpenses: optimisticRecentTransactions,
  }));

  try {
    const savedTransaction = await addTransaction(userId, input);
    markTransactionLogged(userId, savedTransaction.date).catch(error => {
      if (__DEV__) {
        console.warn('[HisabWise][engagement] failed to update streak', error);
      }
    });
    const reconciledTransactions = replaceExpense(getExpenseStoreSnapshot().expenses, {
      ...savedTransaction,
      createdAt: optimisticTransaction.createdAt,
    });
    const reconciledRecent = replaceExpense(getExpenseStoreSnapshot().recentExpenses, {
      ...savedTransaction,
      createdAt: optimisticTransaction.createdAt,
    });

    setState(currentState => ({
      ...currentState,
      ...getDerivedState(reconciledTransactions),
      recentExpenses: sortExpensesByDate(reconciledRecent).slice(0, RECENT_EXPENSES_WINDOW),
    }));
    syncGoalsProgress(userId, reconciledTransactions).catch(() => {});

    return savedTransaction;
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

  const updatedTransactions = updatedExpenses.map(expense => ({
    ...expense,
    type: (expense as any).type || 'expense',
  })) as Transaction[];

  setState(currentState => ({
    ...currentState,
    ...getDerivedState(updatedTransactions),
    recentExpenses: sortExpensesByDate(updatedRecentExpenses.map(expense => ({
      ...expense,
      type: (expense as any).type || 'expense',
    })) as Transaction[]),
  }));

  try {
    await updateExpense(state.userId, expenseId, updates);
    syncGoalsProgress(state.userId, updatedTransactions).catch(() => {});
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

  const updatedTransactions = updatedExpenses.map(expense => ({
    ...expense,
    type: (expense as any).type || 'expense',
  })) as Transaction[];
  const updatedRecentTransactions = updatedRecentExpenses.map(expense => ({
    ...expense,
    type: (expense as any).type || 'expense',
  })) as Transaction[];

  setState(currentState => ({
    ...currentState,
    ...getDerivedState(updatedTransactions),
    recentExpenses: updatedRecentTransactions,
  }));

  try {
    await deleteExpense(state.userId, expenseId);
    syncGoalsProgress(state.userId, updatedTransactions).catch(() => {});
  } catch (error) {
    state = previousState;
    emitChange();
    throw error;
  }
};

export const removeExpensesBulk = async (expenseIds: string[]) => {
  if (!state.userId) {
    throw new Error('User is not authenticated');
  }

  if (expenseIds.length === 0) {
    return;
  }

  const previousState = state;
  const updatedExpenses = expenseIds.reduce(
    (expenses, id) => removeExpenseById(expenses, id),
    state.expenses
  );
  const updatedRecentExpenses = expenseIds.reduce(
    (expenses, id) => removeExpenseById(expenses, id),
    state.recentExpenses
  );

  const updatedTransactions = updatedExpenses.map(expense => ({
    ...expense,
    type: (expense as any).type || 'expense',
  })) as Transaction[];
  const updatedRecentTransactions = updatedRecentExpenses.map(expense => ({
    ...expense,
    type: (expense as any).type || 'expense',
  })) as Transaction[];

  setState(currentState => ({
    ...currentState,
    ...getDerivedState(updatedTransactions),
    recentExpenses: updatedRecentTransactions,
  }));

  try {
    // Delete sequentially to avoid overwhelming Firestore with concurrent ownership checks
    for (const id of expenseIds) {
      await deleteExpense(state.userId!, id);
    }
    syncGoalsProgress(state.userId, updatedTransactions).catch(() => {});
  } catch (error) {
    state = previousState;
    emitChange();
    throw error;
  }
};
