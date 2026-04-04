import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export type NotificationSettings = {
  expenseReminders: boolean;
  budgetAlerts: boolean;
  weeklyReports: boolean;
};

export type UserProfile = {
  userId: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  notifications: NotificationSettings;
  createdAt: number | null;
  updatedAt: number | null;
};

export type UserProfileUpdateInput = {
  avatarUrl?: string;
  email: string;
  name: string;
  phone?: string;
};

export type UserProfileDocument = {
  avatarUrl?: string | null;
  createdAt?: FirebaseFirestoreTypes.Timestamp | number | null;
  email?: string | null;
  name?: string | null;
  notifications?: Partial<NotificationSettings> | null;
  phone?: string | null;
  updatedAt?: FirebaseFirestoreTypes.Timestamp | number | null;
};
