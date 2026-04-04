import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { getAllExpenses } from './expenseService';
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

const normalizeTimestamp = (value?: UserProfileDocument['createdAt']) => {
  if (value && typeof value === 'object' && typeof value.toMillis === 'function') {
    return value.toMillis();
  }

  return typeof value === 'number' ? value : null;
};

const getNotificationSettings = (
  notifications?: Partial<NotificationSettings> | null,
): NotificationSettings => ({
  expenseReminders:
    notifications?.expenseReminders ?? DEFAULT_NOTIFICATION_SETTINGS.expenseReminders,
  budgetAlerts: notifications?.budgetAlerts ?? DEFAULT_NOTIFICATION_SETTINGS.budgetAlerts,
  weeklyReports: notifications?.weeklyReports ?? DEFAULT_NOTIFICATION_SETTINGS.weeklyReports,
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

  return {
    userId: user.uid,
    name: sanitizeProfileText(data?.name) || defaults.name,
    email: sanitizeProfileText(data?.email) || defaults.email,
    phone: sanitizePhoneNumber(data?.phone) || defaults.phone,
    avatarUrl: sanitizeProfileText(data?.avatarUrl) || defaults.avatarUrl,
    notifications: getNotificationSettings(data?.notifications),
    createdAt: normalizeTimestamp(data?.createdAt),
    updatedAt: normalizeTimestamp(data?.updatedAt),
  };
};

const getUserProfileRef = (userId: string) =>
  firestore().collection(USERS_COLLECTION).doc(userId);

export const ensureUserProfileDocument = async (user: FirebaseAuthTypes.User) => {
  const profileRef = getUserProfileRef(user.uid);
  const snapshot = await profileRef.get();
  const payload = getDefaultProfilePayload(user);

  if (!snapshot.exists) {
    await profileRef.set({
      ...payload,
      createdAt: firestore.FieldValue.serverTimestamp(),
    });
    return;
  }

  await profileRef.set(payload, { merge: true });
};

export const subscribeToUserProfile = (
  user: FirebaseAuthTypes.User,
  onUpdate: (profile: UserProfile) => void,
  onError?: (error: Error) => void,
) => {
  ensureUserProfileDocument(user).catch(error => {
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

  await getUserProfileRef(user.uid).set(
    {
      avatarUrl,
      email,
      name,
      phone,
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

  return expenses;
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
