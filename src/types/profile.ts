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

/** Per-category budget limits — key is the category name (e.g. "Food"), value is the limit in ₹ */
export type CategoryBudgets = Record<string, number>;

export type UserProfile = {
  userId: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  monthlyBudgetLimit: number;
  categoryBudgets: CategoryBudgets;
  notifications: NotificationSettings;
  streakDays: number;
  /** Local date key like YYYY-MM-DD for latest logged transaction */
  lastLoggedDate: string | null;
  /** 0-100 habit score derived from streak consistency */
  consistencyScore: number;
  weeklyDigestSeenAt: number | null;
  badges: string[];
  referralCode: string | null;
  referredBy: string | null;
  inviteCount: number;
  referralRewards: number;
  reactivationSnoozedUntil: number | null;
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
  categoryBudgets?: Record<string, number> | null;
  name?: string | null;
  notifications?: Partial<NotificationSettings> | null;
  streakDays?: number | null;
  lastLoggedDate?: string | null;
  consistencyScore?: number | null;
  weeklyDigestSeenAt?: FirebaseFirestoreTypes.Timestamp | number | null;
  badges?: string[] | null;
  referralCode?: string | null;
  referredBy?: string | null;
  inviteCount?: number | null;
  referralRewards?: number | null;
  reactivationSnoozedUntil?: FirebaseFirestoreTypes.Timestamp | number | null;
  phone?: string | null;
  updatedAt?: FirebaseFirestoreTypes.Timestamp | number | null;
};
