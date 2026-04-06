import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export type TransactionType = 'expense' | 'income';

export type Transaction = {
  id: string;
  userId: string;
  amount: number;
  type: TransactionType;
  category: string;
  note: string;
  paymentMethod: string;
  date: string;
  createdAt: number;
};

export type TransactionInput = {
  amount: number;
  type: TransactionType;
  category: string;
  note?: string;
  paymentMethod?: string;
  date: string;
};

export type TransactionUpdateInput = Partial<TransactionInput>;

export type TransactionQueryResult = {
  transactions: Transaction[];
  lastVisible: FirebaseFirestoreTypes.QueryDocumentSnapshot<FirebaseFirestoreTypes.DocumentData> | null;
  hasMore: boolean;
};

export type FirestoreTransactionDocument = {
  id?: string;
  userId?: string;
  amount?: number;
  type?: TransactionType;
  category?: string;
  note?: string;
  paymentMethod?: string;
  date?: FirebaseFirestoreTypes.Timestamp | string | number | Date | null;
  createdAt?: FirebaseFirestoreTypes.Timestamp | number | null;
  updatedAt?: FirebaseFirestoreTypes.Timestamp | number | null;
};

// Backward compatibility: Expense types (deprecated, use Transaction)
export type Expense = Omit<Transaction, 'type'>;
export type ExpenseInput = Omit<TransactionInput, 'type'>;
export type ExpenseUpdateInput = Partial<ExpenseInput>;
export type ExpenseQueryResult = {
  expenses: Expense[];
  lastVisible: FirebaseFirestoreTypes.QueryDocumentSnapshot<FirebaseFirestoreTypes.DocumentData> | null;
  hasMore: boolean;
};
export type FirestoreExpenseDocument = Omit<FirestoreTransactionDocument, 'type'>;
