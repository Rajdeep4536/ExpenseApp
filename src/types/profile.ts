import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export type NotificationSettings = {
  /** Master switch: OS permission + all notification channels */
  pushEnabled: boolean;
  expenseReminders: boolean;
  budgetAlerts: boolean;
  weeklyReports: boolean;
  /** FCM / local nudge if no expense in 48h */
  inactivityNudges: boolean;
  /** Hour 0–23 (local) for daily expense reminder */
  reminderHourLocal: number;
};

export type UserProfile = {
  userId: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  monthlyBudgetLimit: number;
  notifications: NotificationSettings;
  /** Present when synced from Firestore; used to avoid token write → snapshot → sync loops */
  fcmToken?: string;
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
  fcmToken?: string | null;
  fcmTokenUpdatedAt?: FirebaseFirestoreTypes.Timestamp | number | null;
  monthlyBudgetLimit?: number | null;
  name?: string | null;
  notifications?: Partial<NotificationSettings> | null;
  phone?: string | null;
  updatedAt?: FirebaseFirestoreTypes.Timestamp | number | null;
};
