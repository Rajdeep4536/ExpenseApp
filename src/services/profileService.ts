import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import {
  CategoryBudgets,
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

const USERS_COLLECTION = 'users';
const EXPENSES_COLLECTION = 'expenses';
const EXPENSE_BATCH_LIMIT = 200;
const DEFAULT_MONTHLY_BUDGET_LIMIT = 50_000;
const REFERRAL_REWARD_PER_SUCCESS = 100;

const normalizeTimestamp = (value?: UserProfileDocument['createdAt']) => {
  if (value && typeof value === 'object' && typeof value.toMillis === 'function') {
    return value.toMillis();
  }

  return typeof value === 'number' ? value : null;
};

const toDateKey = (date: Date) => {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, '0');
  const d = `${date.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const buildReferralCode = (userId: string) => {
  const base = userId.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'HISABW';
  const suffix = `${Date.now().toString(36).toUpperCase()}`.slice(-4).padStart(4, '0');
  return `${base}${suffix}`.slice(0, 12);
};

const fromDateKey = (value?: string | null) => {
  if (!value || typeof value !== 'string') return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};

const diffDays = (a: Date, b: Date) => {
  const ms = 24 * 60 * 60 * 1000;
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ua - ub) / ms);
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
  streakDays: 0,
  lastLoggedDate: null,
  consistencyScore: 0,
  weeklyDigestSeenAt: null,
  badges: [],
  referralCode: null,
  referredBy: null,
  inviteCount: 0,
  referralRewards: 0,
  reactivationSnoozedUntil: null,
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

  const rawStreak = data?.streakDays;
  const streakDays =
    typeof rawStreak === 'number' && Number.isFinite(rawStreak) && rawStreak >= 0
      ? Math.floor(rawStreak)
      : 0;

  const lastLoggedDate =
    typeof data?.lastLoggedDate === 'string' && data.lastLoggedDate.trim().length > 0
      ? data.lastLoggedDate.trim()
      : null;

  const rawConsistency = data?.consistencyScore;
  const consistencyScore =
    typeof rawConsistency === 'number' && Number.isFinite(rawConsistency)
      ? Math.max(0, Math.min(100, Math.round(rawConsistency)))
      : Math.max(0, Math.min(100, streakDays * 10));

  const categoryBudgets: CategoryBudgets = {};
  if (data?.categoryBudgets && typeof data.categoryBudgets === 'object') {
    Object.entries(data.categoryBudgets).forEach(([key, value]) => {
      if (typeof key !== 'string' || !key.trim()) {
        return;
      }
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        return;
      }
      const rounded = Math.round(value);
      if (rounded >= 0 && rounded <= 10_000_000) {
        categoryBudgets[key] = rounded;
      }
    });
  }

  const badges = Array.isArray(data?.badges)
    ? data.badges.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    : [];
  const inviteCount =
    typeof data?.inviteCount === 'number' && Number.isFinite(data.inviteCount) && data.inviteCount >= 0
      ? Math.floor(data.inviteCount)
      : 0;
  const referralRewards =
    typeof data?.referralRewards === 'number' && Number.isFinite(data.referralRewards) && data.referralRewards >= 0
      ? Math.round(data.referralRewards)
      : 0;
  const referralCode =
    typeof data?.referralCode === 'string' && data.referralCode.trim().length >= 4
      ? data.referralCode.trim().toUpperCase()
      : null;
  const referredBy =
    typeof data?.referredBy === 'string' && data.referredBy.trim().length >= 4
      ? data.referredBy.trim().toUpperCase()
      : null;

  return {
    userId: user.uid,
    name: sanitizeProfileText(data?.name ?? undefined) || (defaults.name || ''),
    email: sanitizeProfileText(data?.email ?? undefined) || (defaults.email || ''),
    phone: sanitizePhoneNumber(data?.phone ?? undefined) || (defaults.phone || ''),
    avatarUrl: sanitizeProfileText(data?.avatarUrl ?? undefined) || (defaults.avatarUrl || ''),
    monthlyBudgetLimit,
    categoryBudgets,
    notifications: getNotificationSettings(data?.notifications),
    streakDays,
    lastLoggedDate,
    consistencyScore,
    weeklyDigestSeenAt: normalizeTimestamp(data?.weeklyDigestSeenAt),
    badges,
    referralCode,
    referredBy,
    inviteCount,
    referralRewards,
    reactivationSnoozedUntil: normalizeTimestamp(data?.reactivationSnoozedUntil),
    fcmToken,
    createdAt: normalizeTimestamp(data?.createdAt),
    updatedAt: normalizeTimestamp(data?.updatedAt),
  };
};

export const markTransactionLogged = async (userId: string, dateInput?: string | Date) => {
  const ref = getUserProfileRef(userId);
  const loggedAt =
    dateInput instanceof Date ? dateInput : typeof dateInput === 'string' ? fromDateKey(dateInput) ?? new Date() : new Date();
  const loggedKey = toDateKey(loggedAt);

  await firestore().runTransaction(async tx => {
    const snap = await tx.get(ref);
    const data = (snap.data() ?? {}) as UserProfileDocument;
    const prevKey = typeof data.lastLoggedDate === 'string' ? data.lastLoggedDate : null;
    const prevStreakRaw = typeof data.streakDays === 'number' ? data.streakDays : 0;
    const prevStreak = Math.max(0, Math.floor(prevStreakRaw));

    if (prevKey === loggedKey) {
      return;
    }

    let nextStreak = 1;
    const prevDate = fromDateKey(prevKey);
    if (prevDate) {
      const dayGap = diffDays(loggedAt, prevDate);
      if (dayGap === 1) {
        nextStreak = prevStreak + 1;
      } else if (dayGap <= 0) {
        // Older backfilled transactions should not reduce current streak.
        nextStreak = prevStreak;
      }
    }

    tx.set(
      ref,
      {
        streakDays: nextStreak,
        lastLoggedDate: loggedKey,
        consistencyScore: Math.max(0, Math.min(100, nextStreak * 10)),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  });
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
        categoryBudgets: {},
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
  if (typeof data?.inviteCount !== 'number') {
    patch.inviteCount = 0;
  }
  if (typeof data?.referralRewards !== 'number') {
    patch.referralRewards = 0;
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

export const updateCategoryBudgetLimit = async (
  userId: string,
  category: string,
  limitRupee: number,
) => {
  const name = sanitizeProfileText(category);
  if (!name) {
    throw new Error('INVALID_CATEGORY');
  }

  // Category names with dots or slashes break Firestore nested field paths
  if (/[./]/.test(name)) {
    throw new Error('INVALID_CATEGORY');
  }

  const clamped = Math.round(Math.min(10_000_000, Math.max(0, limitRupee)));

  await getUserProfileRef(userId).set(
    {
      [`categoryBudgets.${name}`]: clamped,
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
          console.log('[HisabWise][FCM] Firestore token unchanged — skip write');
        }
        return;
      }
    } catch (e) {
      if (__DEV__) {
        console.warn('[HisabWise][FCM] Could not read profile before token write', e);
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
        console.log('[HisabWise][FCM] Token saved to Firestore');
      }
    } catch (e) {
      if (__DEV__) {
        console.warn('[HisabWise][FCM] Failed to save token', e);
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
      console.log('[HisabWise][FCM] Token cleared in Firestore');
    }
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] Failed to clear token', e);
    }
  }
};

export const ensureReferralCode = async (userId: string) => {
  const ref = getUserProfileRef(userId);
  return firestore().runTransaction(async tx => {
    const snap = await tx.get(ref);
    const data = (snap.data() ?? {}) as UserProfileDocument;
    const existing =
      typeof data.referralCode === 'string' && data.referralCode.trim().length >= 4
        ? data.referralCode.trim().toUpperCase()
        : null;
    if (existing) {
      return existing;
    }
    const generated = buildReferralCode(userId);
    tx.set(
      ref,
      {
        referralCode: generated,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
    return generated;
  });
};

export const applyReferralCode = async (userId: string, codeInput: string) => {
  const code = codeInput.trim().toUpperCase();
  if (code.length < 4) {
    throw new Error('INVALID_CODE');
  }

  const usersRef = firestore().collection(USERS_COLLECTION);
  const currentRef = usersRef.doc(userId);
  const [currentSnap, inviterQuery] = await Promise.all([
    currentRef.get(),
    usersRef.where('referralCode', '==', code).limit(1).get(),
  ]);
  const current = (currentSnap.data() ?? {}) as UserProfileDocument;
  const alreadyReferredBy =
    typeof current.referredBy === 'string' && current.referredBy.trim().length > 0;
  const myCode =
    typeof current.referralCode === 'string' ? current.referralCode.trim().toUpperCase() : '';
  if (alreadyReferredBy) {
    throw new Error('ALREADY_CLAIMED');
  }
  if (myCode && myCode === code) {
    throw new Error('SELF_REFERRAL');
  }
  if (inviterQuery.empty) {
    throw new Error('CODE_NOT_FOUND');
  }
  const inviterDoc = inviterQuery.docs[0];
  if (inviterDoc.id === userId) {
    throw new Error('SELF_REFERRAL');
  }
  const inviter = (inviterDoc.data() ?? {}) as UserProfileDocument;
  const nextInviteCount =
    typeof inviter.inviteCount === 'number' && Number.isFinite(inviter.inviteCount)
      ? Math.max(0, Math.floor(inviter.inviteCount)) + 1
      : 1;
  const nextRewards =
    typeof inviter.referralRewards === 'number' && Number.isFinite(inviter.referralRewards)
      ? Math.max(0, Math.round(inviter.referralRewards)) + REFERRAL_REWARD_PER_SUCCESS
      : REFERRAL_REWARD_PER_SUCCESS;

  const batch = firestore().batch();
  batch.set(
    inviterDoc.ref,
    {
      inviteCount: nextInviteCount,
      referralRewards: nextRewards,
      badges: firestore.FieldValue.arrayUnion('growth_referrer'),
      updatedAt: firestore.FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
  batch.set(
    currentRef,
    {
      referredBy: code,
      badges: firestore.FieldValue.arrayUnion('growth_referred_signup'),
      updatedAt: firestore.FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
  await batch.commit();
};

export const snoozeReactivationCard = async (userId: string, days = 2) => {
  const until = Date.now() + Math.max(1, days) * 24 * 60 * 60 * 1000;
  await getUserProfileRef(userId).set(
    {
      reactivationSnoozedUntil: until,
      updatedAt: firestore.FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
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

  // Clean up Firestore data first — once auth is deleted we lose permission to write
  try {
    await cleanupUserData(userId);
  } catch (error) {
    console.warn('Profile cleanup could not finish before account deletion.', error);
  }

  await user.delete();
};
