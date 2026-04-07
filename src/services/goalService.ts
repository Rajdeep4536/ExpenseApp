import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { Platform } from 'react-native';
import type { Transaction } from '../types/expense';
import type { CreateGoalInput, UserGoal, UserGoalDocument } from '../types/goal';
import { parseExpenseDate } from '../utils/expenseDisplay';

const USERS_COLLECTION = 'users';
const GOALS_SUBCOLLECTION = 'goals';
const MAX_ACTIVE_GOALS = 4;
const GOAL_ALERT_CHANNEL = 'spendwise_alerts';

const getGoalsRef = (userId: string) =>
  firestore().collection(USERS_COLLECTION).doc(userId).collection(GOALS_SUBCOLLECTION);

const toMonthKey = (date: Date) => `${date.getFullYear()}-${`${date.getMonth() + 1}`.padStart(2, '0')}`;
const getUserRef = (userId: string) => firestore().collection(USERS_COLLECTION).doc(userId);

const normalizeTs = (value: FirebaseFirestoreTypes.Timestamp | number | null | undefined) => {
  if (value && typeof value === 'object' && typeof value.toMillis === 'function') return value.toMillis();
  return typeof value === 'number' ? value : Date.now();
};

const clampPercent = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
const todayKey = () => new Date().toISOString().slice(0, 10);

const maybeNotifyGoalOutcome = async (
  userId: string,
  goalId: string,
  status: 'completed' | 'failed',
  category: string,
  currentAmount: number,
  targetAmount: number,
) => {
  try {
    const profileSnap = await getUserRef(userId).get();
    const notifications = profileSnap.data()?.notifications;
    if (!notifications?.pushEnabled || !notifications?.budgetAlerts) return;

    const key = `spendwise:goal-outcome:${userId}:${goalId}:${status}:${todayKey()}`;
    const done = await AsyncStorage.getItem(key);
    if (done) return;

    if (Platform.OS === 'android') {
      await notifee.createChannel({
        id: GOAL_ALERT_CHANNEL,
        name: 'Budget & tips',
        importance: AndroidImportance.HIGH,
        vibration: true,
      });
    }

    const title = status === 'completed' ? 'Challenge complete 🎉' : 'Challenge missed ⚠️';
    const body =
      status === 'completed'
        ? `${category} stayed within ${targetAmount.toLocaleString('en-IN')} this month. Great control!`
        : `${category} crossed ${targetAmount.toLocaleString('en-IN')} (now ${currentAmount.toLocaleString('en-IN')}). Try adjusting the cap.`;

    await notifee.displayNotification({
      id: `goal-${status}-${goalId}-${todayKey()}`,
      title,
      body,
      android: {
        channelId: GOAL_ALERT_CHANNEL,
        pressAction: { id: 'default' },
      },
      ios: { sound: 'default' },
    });
    await AsyncStorage.setItem(key, '1');
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][goals] goal outcome notification failed', e);
    }
  }
};

const mapGoalDoc = (
  userId: string,
  doc: FirebaseFirestoreTypes.QueryDocumentSnapshot<FirebaseFirestoreTypes.DocumentData>,
): UserGoal | null => {
  const data = doc.data() as UserGoalDocument;
  const category = typeof data.category === 'string' ? data.category.trim() : '';
  const monthKey = typeof data.monthKey === 'string' ? data.monthKey.trim() : '';
  const targetAmount = typeof data.targetAmount === 'number' ? Math.max(0, Math.round(data.targetAmount)) : 0;
  const currentAmount = typeof data.currentAmount === 'number' ? Math.max(0, Math.round(data.currentAmount)) : 0;
  const type = data.type;
  const status = data.status;
  if (!category || !monthKey || !targetAmount || type !== 'monthly_category_cap') return null;
  if (status !== 'active' && status !== 'completed' && status !== 'failed') return null;

  return {
    id: doc.id,
    userId,
    type,
    title: typeof data.title === 'string' && data.title.trim() ? data.title.trim() : `${category} limit`,
    category,
    targetAmount,
    currentAmount,
    progressPercent: clampPercent(data.progressPercent ?? (currentAmount / targetAmount) * 100),
    status,
    monthKey,
    createdAt: normalizeTs(data.createdAt),
    updatedAt: normalizeTs(data.updatedAt),
    completedAt:
      data.completedAt && typeof data.completedAt === 'object' && typeof data.completedAt.toMillis === 'function'
        ? data.completedAt.toMillis()
        : typeof data.completedAt === 'number'
          ? data.completedAt
          : null,
  };
};

export const subscribeToUserGoals = (
  userId: string,
  onUpdate: (goals: UserGoal[]) => void,
  onError?: (error: Error) => void,
) => {
  if (!userId.trim()) {
    onUpdate([]);
    return () => {};
  }
  return getGoalsRef(userId)
    .orderBy('createdAt', 'desc')
    .onSnapshot(
      snap => {
        const list = snap.docs.map(doc => mapGoalDoc(userId, doc)).filter(Boolean) as UserGoal[];
        onUpdate(list);
      },
      err => onError?.(err instanceof Error ? err : new Error(String(err))),
    );
};

export const createMonthlyCategoryCapGoal = async (
  userId: string,
  input: CreateGoalInput,
): Promise<UserGoal> => {
  if (!userId.trim()) throw new Error('UNAUTHENTICATED');
  const category = input.category.trim();
  if (!category) throw new Error('GOAL_CATEGORY_REQUIRED');
  const targetAmount = Math.round(input.targetAmount);
  if (!Number.isFinite(targetAmount) || targetAmount < 100) throw new Error('GOAL_TARGET_INVALID');
  const monthKey = input.monthKey?.trim() || toMonthKey(new Date());

  const activeSnap = await getGoalsRef(userId).where('status', '==', 'active').limit(MAX_ACTIVE_GOALS + 1).get();
  if (activeSnap.size >= MAX_ACTIVE_GOALS) throw new Error('GOAL_LIMIT_REACHED');

  const duplicate = await getGoalsRef(userId)
    .where('status', '==', 'active')
    .where('type', '==', 'monthly_category_cap')
    .where('monthKey', '==', monthKey)
    .where('category', '==', category)
    .limit(1)
    .get();
  if (!duplicate.empty) throw new Error('GOAL_ALREADY_EXISTS');

  const ref = getGoalsRef(userId).doc();
  await ref.set({
    userId,
    type: 'monthly_category_cap',
    title: `${category} monthly limit`,
    category,
    targetAmount,
    currentAmount: 0,
    progressPercent: 0,
    status: 'active',
    monthKey,
    createdAt: firestore.FieldValue.serverTimestamp(),
    updatedAt: firestore.FieldValue.serverTimestamp(),
    completedAt: null,
  });

  return {
    id: ref.id,
    userId,
    type: 'monthly_category_cap',
    title: `${category} monthly limit`,
    category,
    targetAmount,
    currentAmount: 0,
    progressPercent: 0,
    status: 'active',
    monthKey,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    completedAt: null,
  };
};

export const syncGoalsProgress = async (userId: string, transactions: Transaction[]) => {
  if (!userId.trim()) return;
  const goalsSnap = await getGoalsRef(userId).where('type', '==', 'monthly_category_cap').get();
  if (goalsSnap.empty) return;

  const byMonthCategory = new Map<string, number>();
  const nowMonthKey = toMonthKey(new Date());
  transactions.forEach(tx => {
    if (tx.type !== 'expense') return;
    const d = parseExpenseDate(tx.date);
    if (Number.isNaN(d.getTime())) return;
    const key = `${toMonthKey(d)}::${tx.category.trim().toLowerCase()}`;
    byMonthCategory.set(key, (byMonthCategory.get(key) ?? 0) + tx.amount);
  });

  const batch = firestore().batch();
  let hasChange = false;
  let completedAny = false;
  const outcomeTransitions: Array<{
    goalId: string;
    status: 'completed' | 'failed';
    category: string;
    currentAmount: number;
    targetAmount: number;
  }> = [];
  goalsSnap.docs.forEach(doc => {
    const data = doc.data() as UserGoalDocument;
    if (data.type !== 'monthly_category_cap') return;
    const category = (data.category ?? '').trim();
    const monthKey = (data.monthKey ?? '').trim();
    const targetAmount = Math.round(data.targetAmount ?? 0);
    if (!category || !monthKey || targetAmount <= 0) return;
    const spent = Math.round(byMonthCategory.get(`${monthKey}::${category.toLowerCase()}`) ?? 0);
    const progressPercent = clampPercent((spent / targetAmount) * 100);
    const monthEnded = monthKey < nowMonthKey;
    const nextStatus = monthEnded
      ? spent <= targetAmount
        ? 'completed'
        : 'failed'
      : spent > targetAmount
        ? 'failed'
        : 'active';
    const currentStatus = data.status ?? 'active';
    const oldSpent = Math.round(data.currentAmount ?? 0);
    const oldPercent = Math.round(data.progressPercent ?? 0);
    if (oldSpent === spent && oldPercent === progressPercent && currentStatus === nextStatus) return;

    hasChange = true;
    if (currentStatus !== 'completed' && nextStatus === 'completed') {
      completedAny = true;
    }
    if (currentStatus !== nextStatus && nextStatus !== 'active') {
      outcomeTransitions.push({
        goalId: doc.id,
        status: nextStatus,
        category,
        currentAmount: spent,
        targetAmount,
      });
    }
    batch.set(
      doc.ref,
      {
        currentAmount: spent,
        progressPercent,
        status: nextStatus,
        completedAt: nextStatus === 'completed' ? firestore.FieldValue.serverTimestamp() : null,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  });
  if (completedAny) {
    hasChange = true;
    batch.set(
      getUserRef(userId),
      {
        badges: firestore.FieldValue.arrayUnion('goal_challenge_completed'),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  }
  if (hasChange) {
    await batch.commit();
    for (const evt of outcomeTransitions) {
      await maybeNotifyGoalOutcome(
        userId,
        evt.goalId,
        evt.status,
        evt.category,
        evt.currentAmount,
        evt.targetAmount,
      );
    }
  }
};

export const updateGoalTargetAmount = async (userId: string, goalId: string, targetAmount: number): Promise<void> => {
  if (!userId.trim()) throw new Error('UNAUTHENTICATED');
  if (!goalId.trim()) throw new Error('INVALID_GOAL_ID');
  const next = Math.round(targetAmount);
  if (!Number.isFinite(next) || next < 100) throw new Error('GOAL_TARGET_INVALID');
  await getGoalsRef(userId).doc(goalId).set(
    {
      targetAmount: next,
      status: 'active',
      updatedAt: firestore.FieldValue.serverTimestamp(),
      completedAt: null,
    },
    { merge: true },
  );
};

export const deleteGoal = async (userId: string, goalId: string): Promise<void> => {
  if (!userId.trim()) throw new Error('UNAUTHENTICATED');
  if (!goalId.trim()) throw new Error('INVALID_GOAL_ID');
  await getGoalsRef(userId).doc(goalId).delete();
};

export const deleteGoalsByCategory = async (userId: string, category: string): Promise<void> => {
  if (!userId.trim()) throw new Error('UNAUTHENTICATED');
  const name = category.trim();
  if (!name) return;
  const snap = await getGoalsRef(userId).where('category', '==', name).get();
  if (snap.empty) return;
  const batch = firestore().batch();
  snap.docs.forEach(doc => batch.delete(doc.ref));
  await batch.commit();
};
