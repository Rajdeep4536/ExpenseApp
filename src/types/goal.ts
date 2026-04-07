import type { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export type GoalType = 'monthly_category_cap';
export type GoalStatus = 'active' | 'completed' | 'failed';

export type UserGoal = {
  id: string;
  userId: string;
  type: GoalType;
  title: string;
  category: string;
  targetAmount: number;
  currentAmount: number;
  progressPercent: number;
  status: GoalStatus;
  monthKey: string; // YYYY-MM
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
};

export type UserGoalDocument = {
  userId?: string;
  type?: GoalType;
  title?: string;
  category?: string;
  targetAmount?: number;
  currentAmount?: number;
  progressPercent?: number;
  status?: GoalStatus;
  monthKey?: string;
  createdAt?: FirebaseFirestoreTypes.Timestamp | number | null;
  updatedAt?: FirebaseFirestoreTypes.Timestamp | number | null;
  completedAt?: FirebaseFirestoreTypes.Timestamp | number | null;
};

export type CreateGoalInput = {
  category: string;
  targetAmount: number;
  monthKey?: string;
};
