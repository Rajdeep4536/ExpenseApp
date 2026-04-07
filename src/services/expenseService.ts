import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import {
  Expense,
  ExpenseInput,
  ExpenseQueryResult,
  ExpenseUpdateInput,
  FirestoreExpenseDocument,
  Transaction,
  TransactionInput,
  FirestoreTransactionDocument,
} from '../types/expense';
import { parseExpenseDate, toExpenseDate } from '../utils/expenseDisplay';
import { sortExpensesByDate } from '../utils/expenseAnalytics';

const EXPENSES_COLLECTION = 'expenses';
const DEFAULT_LIMIT = 20;

/** Max rows synced in real time (top-level `expenses` + `userId` field). Export uses paginated `getAllExpenses`. */
export const MAX_SYNCED_EXPENSES = 10_000;
const DEFAULT_PAYMENT_METHOD = 'UPI';
const DEFAULT_CATEGORY = 'Other';

const isFirestoreTimestamp = (
  value: unknown,
): value is FirebaseFirestoreTypes.Timestamp =>
  Boolean(value) && typeof (value as FirebaseFirestoreTypes.Timestamp).toDate === 'function';

const normalizeExpenseDate = (value: FirestoreExpenseDocument['date']) => {
  if (isFirestoreTimestamp(value)) {
    return toExpenseDate(value.toDate());
  }

  if (value instanceof Date) {
    return toExpenseDate(value);
  }

  if (typeof value === 'number') {
    return toExpenseDate(new Date(value));
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = parseExpenseDate(value);
    return Number.isNaN(parsed.getTime()) ? toExpenseDate(new Date()) : toExpenseDate(parsed);
  }

  return toExpenseDate(new Date());
};

const normalizeCreatedAt = (value: FirestoreExpenseDocument['createdAt']) => {
  if (isFirestoreTimestamp(value)) {
    return value.toMillis();
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  return Date.now();
};

const sanitizeAmount = (amount: number) => {
  const normalizedAmount = Number(amount);

  if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
    throw new Error('Expense amount must be a valid number greater than zero.');
  }

  return normalizedAmount;
};

const sanitizeCategory = (category?: string) => {
  const normalizedCategory = category?.trim();

  return normalizedCategory && normalizedCategory.length > 0
    ? normalizedCategory
    : DEFAULT_CATEGORY;
};

const sanitizeNote = (note?: string) => note?.trim() ?? '';

const sanitizePaymentMethod = (paymentMethod?: string) =>
  paymentMethod?.trim() || DEFAULT_PAYMENT_METHOD;

const sanitizeExpenseInput = (input: ExpenseInput) => {
  const parsedDate = parseExpenseDate(input.date);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error('Expense date is invalid.');
  }

  return {
    amount: sanitizeAmount(input.amount),
    category: sanitizeCategory(input.category),
    date: parsedDate,
    note: sanitizeNote(input.note),
    paymentMethod: sanitizePaymentMethod(input.paymentMethod),
  };
};

const sanitizeTransactionInput = (input: TransactionInput) => {
  const parsedDate = parseExpenseDate(input.date);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error('Transaction date is invalid.');
  }

  return {
    amount: sanitizeAmount(input.amount),
    type: input.type,
    category: sanitizeCategory(input.category),
    date: parsedDate,
    note: sanitizeNote(input.note),
    paymentMethod: sanitizePaymentMethod(input.paymentMethod),
  };
};

const sanitizeExpenseUpdates = (updates: ExpenseUpdateInput) => {
  const sanitizedUpdates: Record<string, unknown> = {};

  if (updates.amount !== undefined) {
    sanitizedUpdates.amount = sanitizeAmount(updates.amount);
  }

  if (updates.category !== undefined) {
    sanitizedUpdates.category = sanitizeCategory(updates.category);
  }

  if (updates.note !== undefined) {
    sanitizedUpdates.note = sanitizeNote(updates.note);
  }

  if (updates.paymentMethod !== undefined) {
    sanitizedUpdates.paymentMethod = sanitizePaymentMethod(updates.paymentMethod);
  }

  if (updates.date !== undefined) {
    const parsedDate = parseExpenseDate(updates.date);

    if (Number.isNaN(parsedDate.getTime())) {
      throw new Error('Expense date is invalid.');
    }

    sanitizedUpdates.date = firestore.Timestamp.fromDate(parsedDate);
  }

  sanitizedUpdates.updatedAt = firestore.FieldValue.serverTimestamp();

  return sanitizedUpdates;
};

const mapExpenseDocument = (
  document: FirebaseFirestoreTypes.QueryDocumentSnapshot<FirebaseFirestoreTypes.DocumentData>,
): Transaction => {
  const data = document.data() as FirestoreTransactionDocument;
  const createdAt = normalizeCreatedAt(data.createdAt);

  return {
    id: document.id,
    userId: String(data.userId ?? ''),
    amount: Number.isFinite(Number(data.amount)) ? Number(data.amount) : 0,
    type: (data.type as Transaction['type']) || 'expense', // Default to 'expense' for backward compatibility
    category: sanitizeCategory(data.category),
    note: sanitizeNote(data.note),
    paymentMethod: sanitizePaymentMethod(data.paymentMethod),
    date: normalizeExpenseDate(data.date),
    createdAt,
  };
};

/**
 * Equality-only filter on `userId` uses Firestore's automatic single-field index — no composite index
 * with `orderBy` is required (avoids [firestore/failed-precondition] when indexes aren't deployed).
 * Sort by `createdAt` in memory after fetch.
 */
const buildExpenseQuery = (
  userId: string,
  limitCount: number,
  lastVisible?: FirebaseFirestoreTypes.QueryDocumentSnapshot<FirebaseFirestoreTypes.DocumentData> | null,
) => {
  let query = firestore().collection(EXPENSES_COLLECTION).where('userId', '==', userId).limit(limitCount);

  if (lastVisible) {
    query = query.startAfter(lastVisible);
  }

  return query;
};

const sortExpensesByCreatedAtDesc = (expenses: Expense[]): Expense[] =>
  [...expenses].sort((a, b) => b.createdAt - a.createdAt);

export const addExpense = async (userId: string, input: ExpenseInput): Promise<Expense> => {
  if (!userId.trim()) {
    throw new Error('User is not authenticated.');
  }

  const documentRef = firestore().collection(EXPENSES_COLLECTION).doc();
  const sanitizedInput = sanitizeExpenseInput(input);

  const payload = {
    id: documentRef.id,
    userId,
    amount: sanitizedInput.amount,
    category: sanitizedInput.category,
    note: sanitizedInput.note,
    paymentMethod: sanitizedInput.paymentMethod,
    date: firestore.Timestamp.fromDate(sanitizedInput.date),
    createdAt: firestore.FieldValue.serverTimestamp(),
    updatedAt: firestore.FieldValue.serverTimestamp(),
  };

  await documentRef.set(payload);

  return {
    id: documentRef.id,
    userId,
    amount: payload.amount,
    category: payload.category,
    note: payload.note,
    paymentMethod: payload.paymentMethod,
    date: toExpenseDate(sanitizedInput.date),
    createdAt: Date.now(),
  };
};

export const addTransaction = async (userId: string, input: TransactionInput): Promise<Transaction> => {
  if (!userId.trim()) {
    throw new Error('User is not authenticated.');
  }

  const documentRef = firestore().collection(EXPENSES_COLLECTION).doc();
  const sanitizedInput = sanitizeTransactionInput(input);

  const payload = {
    id: documentRef.id,
    userId,
    amount: sanitizedInput.amount,
    type: sanitizedInput.type,
    category: sanitizedInput.category,
    note: sanitizedInput.note,
    paymentMethod: sanitizedInput.paymentMethod,
    date: firestore.Timestamp.fromDate(sanitizedInput.date),
    createdAt: firestore.FieldValue.serverTimestamp(),
    updatedAt: firestore.FieldValue.serverTimestamp(),
  };

  await documentRef.set(payload);

  return {
    id: documentRef.id,
    userId,
    amount: payload.amount,
    type: payload.type,
    category: payload.category,
    note: payload.note,
    paymentMethod: payload.paymentMethod,
    date: toExpenseDate(sanitizedInput.date),
    createdAt: Date.now(),
  };
};

export const getRecentExpenses = async (
  userId: string,
  limitCount = DEFAULT_LIMIT,
  lastVisible?: FirebaseFirestoreTypes.QueryDocumentSnapshot<FirebaseFirestoreTypes.DocumentData> | null,
): Promise<ExpenseQueryResult> => {
  const snapshot = await buildExpenseQuery(userId, limitCount, lastVisible).get();
  const lastDocument = snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;

  return {
    expenses: sortExpensesByCreatedAtDesc(snapshot.docs.map(mapExpenseDocument)) as Expense[],
    lastVisible: lastDocument,
    hasMore: snapshot.docs.length === limitCount,
  };
};

export const getAllExpenses = async (
  userId: string,
  limitCount = 100,
  lastVisible?: FirebaseFirestoreTypes.QueryDocumentSnapshot<FirebaseFirestoreTypes.DocumentData> | null,
): Promise<ExpenseQueryResult> => {
  const snapshot = await buildExpenseQuery(userId, limitCount, lastVisible).get();
  const lastDocument = snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;

  return {
    expenses: sortExpensesByCreatedAtDesc(snapshot.docs.map(mapExpenseDocument)) as Expense[],
    lastVisible: lastDocument,
    hasMore: snapshot.docs.length === limitCount,
  };
};

/**
 * Paginates all rows for `userId` from the `expenses` collection (same source as the live store).
 * Note: Firestore path is top-level `expenses` with `userId` field, not `users/{id}/transactions`.
 */
export const fetchAllTransactionsForUser = async (userId: string): Promise<Transaction[]> => {
  if (!userId.trim()) {
    throw new Error('User is not authenticated.');
  }

  let lastVisible: FirebaseFirestoreTypes.QueryDocumentSnapshot<FirebaseFirestoreTypes.DocumentData> | null = null;
  let hasMore = true;
  const list: Transaction[] = [];

  while (hasMore) {
    const page = await getAllExpenses(userId, 500, lastVisible ?? undefined);
    list.push(...(page.expenses as Transaction[]));
    lastVisible = page.lastVisible;
    hasMore = page.hasMore && Boolean(page.lastVisible);
  }

  return sortExpensesByDate(list);
};

/**
 * Single Firestore listener: all expenses for this user (newest first after sort), capped for client memory.
 * Query uses only `where('userId','==',…)` so no composite index is required.
 */
export const subscribeToUserExpenses = (
  userId: string,
  onUpdate: (expenses: Expense[]) => void,
  onError?: (error: Error) => void,
) => {
  if (!userId.trim()) {
    onError?.(new Error('User is not authenticated.'));
    return () => {};
  }

  return firestore()
    .collection(EXPENSES_COLLECTION)
    .where('userId', '==', userId)
    .limit(MAX_SYNCED_EXPENSES)
    .onSnapshot(
      snapshot => {
        const mapped = snapshot.docs.map(mapExpenseDocument);
        const sorted = sortExpensesByCreatedAtDesc(mapped);
        if (__DEV__) {
          console.log('[HisabWise][Expenses] Fetched expenses:', sorted.length, 'User ID:', userId);
        }
        onUpdate(sorted as Expense[]);
      },
      error => {
        onError?.(error instanceof Error ? error : new Error(String(error)));
      },
    );
};

const getOwnedExpenseDocument = async (expenseId: string, userId: string) => {
  const document = await firestore().collection(EXPENSES_COLLECTION).doc(expenseId).get();

  if (!document.exists) {
    throw new Error('Expense not found.');
  }

  const data = document.data() as FirestoreExpenseDocument;

  if (data.userId !== userId) {
    throw new Error('You do not have permission to modify this expense.');
  }

  return document;
};

export const updateExpense = async (
  userId: string,
  expenseId: string,
  updates: ExpenseUpdateInput,
): Promise<void> => {
  const document = await getOwnedExpenseDocument(expenseId, userId);
  const sanitizedUpdates = sanitizeExpenseUpdates(updates);

  await document.ref.update(sanitizedUpdates);
};

export const deleteExpense = async (userId: string, expenseId: string): Promise<void> => {
  const document = await getOwnedExpenseDocument(expenseId, userId);
  await document.ref.delete();
};

/*
Suggested Firestore rules:

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    match /expenses/{expenseId} {
      allow create: if request.auth != null
        && request.resource.data.userId == request.auth.uid;
      allow read, update, delete: if request.auth != null
        && resource.data.userId == request.auth.uid;
    }
  }
}
*/
