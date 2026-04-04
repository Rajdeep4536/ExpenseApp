import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export type Expense = {
  id: string;
  userId: string;
  amount: number;
  category: string;
  note: string;
  paymentMethod: string;
  date: string;
  createdAt: number;
};

export type ExpenseInput = {
  amount: number;
  category: string;
  note?: string;
  paymentMethod?: string;
  date: string;
};

export type ExpenseUpdateInput = Partial<ExpenseInput>;

export type ExpenseQueryResult = {
  expenses: Expense[];
  lastVisible: FirebaseFirestoreTypes.QueryDocumentSnapshot<FirebaseFirestoreTypes.DocumentData> | null;
  hasMore: boolean;
};

export type FirestoreExpenseDocument = {
  id?: string;
  userId?: string;
  amount?: number;
  category?: string;
  note?: string;
  paymentMethod?: string;
  date?: FirebaseFirestoreTypes.Timestamp | string | number | Date | null;
  createdAt?: FirebaseFirestoreTypes.Timestamp | number | null;
  updatedAt?: FirebaseFirestoreTypes.Timestamp | number | null;
};
