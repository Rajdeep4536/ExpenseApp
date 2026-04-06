import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { getAllExpenses } from './expenseService';
import { sortExpensesByDate } from '../utils/expenseAnalytics';
import { Expense } from '../types/expense';
import {
  NotificationSettings,
  UserProfile,
  UserProfileDocument,
  UserProfileUpdateInput,
} from '../types/profile';
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  getProfileNameFromUser,
  sanitizePhoneNumber,
  sanitizeProfileText,
} from '../utils/profile';
import { buildExpensesCsv } from '../utils/profileExport';

const USERS_COLLECTION = 'users';
const EXPENSES_COLLECTION = 'expenses';
const EXPENSE_BATCH_LIMIT = 200;
const DEFAULT_MONTHLY_BUDGET_LIMIT = 50_000;

const normalizeTimestamp = (value?: UserProfileDocument['createdAt']) => {
  if (value && typeof value === 'object' && typeof value.toMillis === 'function') {
    return value.toMillis();
  }

  return typeof value === 'number' ? value : null;
};

const getNotificationSettings = (
  notifications?: Partial<NotificationSettings> | null,
): NotificationSettings => ({
  pushEnabled: notifications?.pushEnabled ?? DEFAULT_NOTIFICATION_SETTINGS.pushEnabled,
  expenseReminders:
    notifications?.expenseReminders ?? DEFAULT_NOTIFICATION_SETTINGS.expenseReminders,
  budgetAlerts: notifications?.budgetAlerts ?? DEFAULT_NOTIFICATION_SETTINGS.budgetAlerts,
  weeklyReports: notifications?.weeklyReports ?? DEFAULT_NOTIFICATION_SETTINGS.weeklyReports,
  inactivityNudges:
    notifications?.inactivityNudges ?? DEFAULT_NOTIFICATION_SETTINGS.inactivityNudges,
  reminderHourLocal:
    typeof notifications?.reminderHourLocal === 'number' &&
    notifications.reminderHourLocal >= 0 &&
    notifications.reminderHourLocal <= 23
      ? Math.floor(notifications.reminderHourLocal)
      : DEFAULT_NOTIFICATION_SETTINGS.reminderHourLocal,
});

const getDefaultProfilePayload = (user: FirebaseAuthTypes.User) => ({
  avatarUrl: user.photoURL ?? '',
  email: user.email ?? '',
  name: getProfileNameFromUser(user),
  notifications: DEFAULT_NOTIFICATION_SETTINGS,
  phone: user.phoneNumber ?? '',
  updatedAt: firestore.FieldValue.serverTimestamp(),
});

const mapProfileDocument = (
  user: FirebaseAuthTypes.User,
  data?: UserProfileDocument,
): UserProfile => {
  const defaults = getDefaultProfilePayload(user);

  const rawBudget = data?.monthlyBudgetLimit;
  const monthlyBudgetLimit =
    typeof rawBudget === 'number' &&
    Number.isFinite(rawBudget) &&
    rawBudget >= 1_000 &&
    rawBudget <= 10_000_000
      ? Math.round(rawBudget)
      : DEFAULT_MONTHLY_BUDGET_LIMIT;

  const rawFcm = data?.fcmToken;
  const fcmToken =
    typeof rawFcm === 'string' && rawFcm.trim().length > 0 ? rawFcm.trim() : undefined;

  return {
    userId: user.uid,
    name: sanitizeProfileText(data?.name ?? undefined) || (defaults.name || ''),
    email: sanitizeProfileText(data?.email ?? undefined) || (defaults.email || ''),
    phone: sanitizePhoneNumber(data?.phone ?? undefined) || (defaults.phone || ''),
    avatarUrl: sanitizeProfileText(data?.avatarUrl ?? undefined) || (defaults.avatarUrl || ''),
    monthlyBudgetLimit,
    notifications: getNotificationSettings(data?.notifications),
    fcmToken,
    createdAt: normalizeTimestamp(data?.createdAt),
    updatedAt: normalizeTimestamp(data?.updatedAt),
  };
};

const getUserProfileRef = (userId: string) =>
  firestore().collection(USERS_COLLECTION).doc(userId);

/**
 * Firestore is the source of truth: fetch the profile doc; create only if missing;
 * otherwise merge only missing optional fields — never overwrite existing user data on login.
 */
export const checkOrCreateUser = async (user: FirebaseAuthTypes.User) => {
  const profileRef = getUserProfileRef(user.uid);
  const snapshot = await profileRef.get();
  const payload = getDefaultProfilePayload(user);

  if (!snapshot.exists) {
    await profileRef.set(
      {
        ...payload,
        monthlyBudgetLimit: DEFAULT_MONTHLY_BUDGET_LIMIT,
        createdAt: firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
    return;
  }

  const data = snapshot.data() as UserProfileDocument | undefined;
  const patch: Record<string, unknown> = {};

  if (!data?.notifications) {
    patch.notifications = DEFAULT_NOTIFICATION_SETTINGS;
  }

  const existingPhone = typeof data?.phone === 'string' ? data.phone.trim() : '';
  if (!existingPhone && user.phoneNumber) {
    patch.phone = user.phoneNumber;
  }

  if (Object.keys(patch).length > 0) {
    patch.updatedAt = firestore.FieldValue.serverTimestamp();
    await profileRef.set(patch, { merge: true });
  }
};

/** @deprecated Prefer checkOrCreateUser — same implementation */
export const ensureUserProfileDocument = checkOrCreateUser;

export const subscribeToUserProfile = (
  user: FirebaseAuthTypes.User,
  onUpdate: (profile: UserProfile) => void,
  onError?: (error: Error) => void,
) => {
  checkOrCreateUser(user).catch(error => {
    onError?.(error instanceof Error ? error : new Error('Failed to prepare user profile'));
  });

  return getUserProfileRef(user.uid).onSnapshot(
    snapshot => {
      onUpdate(mapProfileDocument(user, snapshot.data() as UserProfileDocument | undefined));
    },
    error => {
      onError?.(error);
    },
  );
};

export const updateUserProfile = async (
  user: FirebaseAuthTypes.User,
  input: UserProfileUpdateInput,
) => {
  const name = sanitizeProfileText(input.name);
  const email = sanitizeProfileText(input.email);
  const phone = sanitizePhoneNumber(input.phone);
  const avatarUrl = sanitizeProfileText(input.avatarUrl);

  if (!name) {
    throw new Error('Please enter your name.');
  }

  if (!email) {
    throw new Error('Please enter your email.');
  }

  if (email !== user.email) {
    await user.updateEmail(email);
  }

  if (name !== user.displayName || avatarUrl !== (user.photoURL ?? '')) {
    await user.updateProfile({
      displayName: name,
      photoURL: avatarUrl || null,
    });
  }

  const updateData = {
    avatarUrl,
    email,
    name,
    phone,
    updatedAt: firestore.FieldValue.serverTimestamp(),
  };

  await getUserProfileRef(user.uid).set(
    updateData,
    { merge: true },
  );
};

export const updateMonthlyBudgetLimit = async (userId: string, limitRupee: number) => {
  const clamped = Math.round(
    Math.min(10_000_000, Math.max(1_000, limitRupee)),
  );

  await getUserProfileRef(userId).set(
    {
      monthlyBudgetLimit: clamped,
      updatedAt: firestore.FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
};

export const updateNotificationSettings = async (
  userId: string,
  settings: NotificationSettings,
) => {
  await getUserProfileRef(userId).set(
    {
      notifications: settings,
      updatedAt: firestore.FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
};

export const updateUserFcmToken = async (userId: string, token: string | null) => {
  const ref = getUserProfileRef(userId);

  if (token) {
    try {
      const snap = await ref.get();
      const existing = snap.data()?.fcmToken;
      if (typeof existing === 'string' && existing === token) {
        if (__DEV__) {
          console.log('[SpendWise][FCM] Firestore token unchanged — skip write');
        }
        return;
      }
    } catch (e) {
      if (__DEV__) {
        console.warn('[SpendWise][FCM] Could not read profile before token write', e);
      }
    }

    try {
      await ref.set(
        {
          fcmToken: token,
          fcmTokenUpdatedAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
      if (__DEV__) {
        console.log('[SpendWise][FCM] Token saved to Firestore');
      }
    } catch (e) {
      if (__DEV__) {
        console.warn('[SpendWise][FCM] Failed to save token', e);
      }
      throw e;
    }
    return;
  }

  try {
    const snap = await ref.get();
    if (!snap.exists || !snap.data()?.fcmToken) {
      return;
    }
    await ref.set(
      {
        fcmToken: firestore.FieldValue.delete(),
        fcmTokenUpdatedAt: firestore.FieldValue.delete(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
    if (__DEV__) {
      console.log('[SpendWise][FCM] Token cleared in Firestore');
    }
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] Failed to clear token', e);
    }
  }
};

const getAllUserExpenses = async (userId: string): Promise<Expense[]> => {
  let lastVisible = null;
  let hasMore = true;
  const expenses: Expense[] = [];

  while (hasMore) {
    const page = await getAllExpenses(userId, 100, lastVisible);
    expenses.push(...page.expenses);
    lastVisible = page.lastVisible;
    hasMore = page.hasMore && Boolean(page.lastVisible);
  }

  return sortExpensesByDate(expenses as any);
};

export const exportUserExpensesCsv = async (userId: string) => {
  const expenses = await getAllUserExpenses(userId);

  return {
    content: buildExpensesCsv(expenses),
    count: expenses.length,
    fileName: `spendwise-expenses-${new Date().toISOString().slice(0, 10)}.csv`,
  };
};

export const sendPasswordResetForCurrentUser = async (email: string) => {
  if (!email.trim()) {
    throw new Error('No email address is available for this account.');
  }

  await auth().sendPasswordResetEmail(email.trim());
};

const cleanupUserData = async (userId: string) => {
  const expensesRef = firestore().collection(EXPENSES_COLLECTION);

  while (true) {
    const snapshot = await expensesRef.where('userId', '==', userId).limit(EXPENSE_BATCH_LIMIT).get();

    if (snapshot.empty) {
      break;
    }

    const batch = firestore().batch();
    snapshot.docs.forEach(document => {
      batch.delete(document.ref);
    });
    await batch.commit();
  }

  await getUserProfileRef(userId).delete().catch(() => {
    // Ignore missing profile documents during cleanup.
  });
};

export const deleteCurrentUserAccount = async (user: FirebaseAuthTypes.User) => {
  const userId = user.uid;

  await user.delete();

  cleanupUserData(userId).catch(error => {
    console.warn('Account deleted, but profile cleanup could not finish immediately.', error);
  });
};
