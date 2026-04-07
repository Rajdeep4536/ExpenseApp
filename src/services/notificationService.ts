/**
 * Push + local notifications (FCM + Notifee).
 *
 * Performance: infrastructure sync (token, permissions, daily trigger) runs ONLY when
 * notification settings / FCM token identity change — not on every expense update.
 *
 * Smart local alerts:
 *  - Daily summary  (6–9 PM once/day) — today's spend + top category
 *  - Inactivity     (no expense logged for 2+ days)
 *  - Budget alert   (80% of monthly budget reached)
 *  - Saving tip     (spending ≥ 90% of budget — one-time encouragement)
 *  - Max 2 local notifications per day; none after 10 PM.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee, {
  AndroidImportance,
  AndroidStyle,
  AuthorizationStatus,
  RepeatFrequency,
  TriggerType,
} from '@notifee/react-native';
import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { AppState, PermissionsAndroid, Platform } from 'react-native';
import type { NotificationSettings } from '../types/profile';
import { updateUserFcmToken } from './profileService';

export const DAILY_REMINDER_NOTIFICATION_ID = 'spendwise-daily-reminder';

const CHANNEL_DAILY = 'spendwise_daily';
const CHANNEL_ALERTS = 'spendwise_alerts';
const CHANNEL_REMOTE = 'spendwise_remote';

const DAILY_BODIES = [
  "Don't forget to track your expenses today 💸",
  'Track kar liya kya aaj ka kharcha? 😄',
  'Money check 💰 — see where you spent today',
  'Small savings = big wins 🚀',
];

const SAVING_TIPS = [
  "You're spending a lot this month 👀 — try the 24-hour rule before your next big purchase.",
  'Big spender energy detected 💸 — maybe skip one takeout this week?',
  "Your wallet called, it's tired 😅 — time to hit the brakes on spending.",
  "Almost at budget limit! Small swaps = big savings 🎯 — cook one meal at home today?",
];

/** Avoid re-creating the same Notifee daily trigger on every sync (native churn + lag). */
let lastDailyScheduleKey: string | null = null;

let foregroundUnsubscribe: (() => void) | null = null;

function pickDailyBody(): string {
  const i = Math.floor(Date.now() / 86_400_000) % DAILY_BODIES.length;
  return DAILY_BODIES[i];
}

function pickSavingTip(): string {
  const i = Math.floor(Date.now() / 86_400_000) % SAVING_TIPS.length;
  return SAVING_TIPS[i];
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function parseDateKey(value: string | null | undefined): Date | null {
  if (!value || typeof value !== 'string') return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function dayDiff(from: Date, to: Date): number {
  const ms = 24 * 60 * 60 * 1000;
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / ms);
}

/** True if the current local hour is >= 22 (10 PM). */
function isAfter10PM(): boolean {
  return new Date().getHours() >= 22;
}

/** True if the current local hour is within the daily-summary window (6–9 PM). */
function isInDailySummaryWindow(): boolean {
  const h = new Date().getHours();
  return h >= 18 && h < 21;
}

// ─── Daily notification count cap (max 2 per day) ──────────────────────────

const NOTIF_COUNT_PREFIX = 'spendwise:notif-count:';

async function getDailyNotifCount(userId: string): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(`${NOTIF_COUNT_PREFIX}${userId}:${todayKey()}`);
    return raw ? parseInt(raw, 10) : 0;
  } catch {
    return 0;
  }
}

async function incrementDailyNotifCount(userId: string): Promise<void> {
  try {
    const key = `${NOTIF_COUNT_PREFIX}${userId}:${todayKey()}`;
    const current = await getDailyNotifCount(userId);
    await AsyncStorage.setItem(key, String(current + 1));
  } catch {
    // non-critical
  }
}

/**
 * Returns true if we can still send a local notification today.
 * Guards: not after 10 PM, less than 2 already sent today.
 */
async function canSendLocalNotification(userId: string): Promise<boolean> {
  if (isAfter10PM()) {
    return false;
  }
  const count = await getDailyNotifCount(userId);
  return count < 2;
}

// ─── Channel setup ──────────────────────────────────────────────────────────

async function ensureChannels(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  try {
    await Promise.all([
      notifee.createChannel({
        id: CHANNEL_DAILY,
        name: 'Daily reminders',
        importance: AndroidImportance.DEFAULT,
        vibration: true,
      }),
      notifee.createChannel({
        id: CHANNEL_ALERTS,
        name: 'Budget & tips',
        importance: AndroidImportance.HIGH,
        vibration: true,
      }),
      notifee.createChannel({
        id: CHANNEL_REMOTE,
        name: 'Updates & summaries',
        importance: AndroidImportance.DEFAULT,
        vibration: true,
      }),
    ]);
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] ensureChannels failed', e);
    }
  }
}

// ─── Permission helpers ──────────────────────────────────────────────────────

async function requestMessagingPermissionSafe(): Promise<void> {
  try {
    await messaging().requestPermission();
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] messaging.requestPermission', e);
    }
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    await ensureChannels();
  } catch {
    // ensureChannels logs internally
  }

  if (Platform.OS === 'android' && Platform.Version >= 33) {
    try {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      if (result !== PermissionsAndroid.RESULTS.GRANTED) {
        return false;
      }
    } catch (e) {
      if (__DEV__) {
        console.warn('[HisabWise][FCM] POST_NOTIFICATIONS request failed', e);
      }
      return false;
    }
  }

  let notifeeOk = false;
  try {
    const settings = await notifee.requestPermission();
    notifeeOk =
      settings.authorizationStatus === AuthorizationStatus.AUTHORIZED ||
      settings.authorizationStatus === AuthorizationStatus.PROVISIONAL;
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] notifee.requestPermission failed', e);
    }
  }

  await requestMessagingPermissionSafe();

  if (Platform.OS === 'ios') {
    try {
      const auth = await messaging().hasPermission();
      const iosOk =
        auth === messaging.AuthorizationStatus.AUTHORIZED ||
        auth === messaging.AuthorizationStatus.PROVISIONAL;
      return iosOk && notifeeOk;
    } catch {
      return notifeeOk;
    }
  }

  return notifeeOk;
}

// ─── Remote notification display ─────────────────────────────────────────────

export async function displayRemoteNotification(
  remoteMessage: FirebaseMessagingTypes.RemoteMessage | null | undefined,
): Promise<void> {
  try {
    if (!remoteMessage) {
      return;
    }
    await ensureChannels();
    const data = remoteMessage.data && typeof remoteMessage.data === 'object' ? remoteMessage.data : {};
    const title =
      remoteMessage.notification?.title ??
      (typeof data.title === 'string' ? data.title : 'HisabWise');
    const body =
      remoteMessage.notification?.body ?? (typeof data.body === 'string' ? data.body : '');

    if (!body || typeof body !== 'string') {
      return;
    }

    await notifee.displayNotification({
      title: typeof title === 'string' ? title : 'HisabWise',
      body,
      data: data as Record<string, string | number | object>,
      android: {
        channelId: CHANNEL_REMOTE,
        pressAction: { id: 'default' },
        style: {
          type: AndroidStyle.BIGTEXT,
          text: body, // Full message in BigText
        },
      },
      ios: { foregroundPresentationOptions: { banner: true, sound: true, badge: true } },
    });
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] displayRemoteNotification failed', e);
    }
  }
}

// ─── Foreground messaging listener ───────────────────────────────────────────

export function attachForegroundMessagingListener(): void {
  if (foregroundUnsubscribe) {
    return;
  }
  try {
    foregroundUnsubscribe = messaging().onMessage(async remoteMessage => {
      try {
        await displayRemoteNotification(remoteMessage);
      } catch (e) {
        if (__DEV__) {
          console.warn('[HisabWise][FCM] onMessage handler error', e);
        }
      }
    });
    if (__DEV__) {
      console.log('[HisabWise][FCM] Foreground onMessage attached');
    }
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] attachForegroundMessagingListener failed', e);
    }
  }
}

export function detachForegroundMessagingListener(): void {
  try {
    foregroundUnsubscribe?.();
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] detachForegroundMessagingListener', e);
    }
  } finally {
    foregroundUnsubscribe = null;
    if (__DEV__) {
      console.log('[HisabWise][FCM] Foreground onMessage detached');
    }
  }
}

// ─── Daily reminder trigger (scheduled) ──────────────────────────────────────

export async function cancelDailyReminder(): Promise<void> {
  try {
    await notifee.cancelTriggerNotification(DAILY_REMINDER_NOTIFICATION_ID);
  } catch {
    // ignore
  }
  lastDailyScheduleKey = null;
}

export async function scheduleDailyExpenseReminder(
  hourLocal: number,
  expenseRemindersEnabled: boolean,
): Promise<void> {
  if (!expenseRemindersEnabled) {
    await cancelDailyReminder();
    return;
  }

  const h = Math.min(23, Math.max(0, Math.floor(Number.isFinite(hourLocal) ? hourLocal : 19)));
  const scheduleKey = `daily:${h}`;
  if (lastDailyScheduleKey === scheduleKey) {
    if (__DEV__) {
      console.log('[HisabWise][FCM] Daily trigger unchanged — skip reschedule');
    }
    return;
  }

  try {
    await ensureChannels();
    await cancelDailyReminder();

    const now = new Date();
    const next = new Date(now);
    next.setHours(h, 0, 0, 0);
    if (next.getTime() <= now.getTime()) {
      next.setDate(next.getDate() + 1);
    }

    await notifee.createTriggerNotification(
      {
        id: DAILY_REMINDER_NOTIFICATION_ID,
        title: 'Money check 💰',
        body: pickDailyBody(),
        android: {
          channelId: CHANNEL_DAILY,
          pressAction: { id: 'default' },
        },
        ios: { sound: 'default' },
      },
      {
        type: TriggerType.TIMESTAMP,
        timestamp: next.getTime(),
        repeatFrequency: RepeatFrequency.DAILY,
      },
    );
    lastDailyScheduleKey = scheduleKey;
    if (__DEV__) {
      console.log('[HisabWise][FCM] Daily reminder scheduled', scheduleKey);
    }
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] scheduleDailyExpenseReminder failed', e);
    }
  }
}

// ─── FCM token management ──────────────────────────────────────────────────

async function registerFcmToken(
  userId: string,
  knownFirestoreToken?: string | null,
): Promise<string | null> {
  try {
    if (Platform.OS === 'ios') {
      try {
        await messaging().registerDeviceForRemoteMessages();
      } catch (e) {
        if (__DEV__) {
          console.warn('[HisabWise][FCM] registerDeviceForRemoteMessages', e);
        }
      }
    }

    let token: string | null = null;
    try {
      const t = await messaging().getToken();
      token = typeof t === 'string' && t.length > 0 ? t : null;
    } catch (e) {
      if (__DEV__) {
        console.warn('[HisabWise][FCM] getToken failed', e);
      }
      return null;
    }

    if (!token) {
      return null;
    }

    if (knownFirestoreToken === token) {
      if (__DEV__) {
        console.log('[HisabWise][FCM] Token matches Firestore — skip write');
      }
      return token;
    }

    try {
      await updateUserFcmToken(userId, token);
    } catch (e) {
      if (__DEV__) {
        console.warn('[HisabWise][FCM] updateUserFcmToken failed', e);
      }
    }
    return token;
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] registerFcmToken unexpected error', e);
    }
    return null;
  }
}

export function subscribeToTokenRefresh(userId: string): () => void {
  try {
    return messaging().onTokenRefresh(async newToken => {
      try {
        if (!newToken || typeof newToken !== 'string') {
          return;
        }
        if (__DEV__) {
          console.log('[HisabWise][FCM] onTokenRefresh');
        }
        await updateUserFcmToken(userId, newToken);
      } catch (e) {
        if (__DEV__) {
          console.warn('[HisabWise][FCM] onTokenRefresh save failed', e);
        }
      }
    });
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] onTokenRefresh subscribe failed', e);
    }
    return () => {};
  }
}

// ─── Smart local alert functions ──────────────────────────────────────────────

/**
 * Daily spending summary — fires once per day during the 6–9 PM window.
 * Shows today's total spend and top spending category.
 */
async function maybeDailySummaryAlert(
  userId: string,
  settings: NotificationSettings,
  todaySpend: number,
  topCategory: string | null,
): Promise<void> {
  if (!settings.pushEnabled || !settings.expenseReminders) {
    return;
  }
  if (!isInDailySummaryWindow()) {
    return;
  }
  if (todaySpend <= 0) {
    return;
  }

  const key = `spendwise:daily-summary:${userId}:${todayKey()}`;
  const done = await AsyncStorage.getItem(key);
  if (done) {
    return;
  }

  if (!(await canSendLocalNotification(userId))) {
    return;
  }

  const amountStr = `₹${Math.round(todaySpend).toLocaleString('en-IN')}`;
  const shortBody = topCategory
    ? `You spent ${amountStr} today. ${topCategory} is your top category 📊`
    : `You spent ${amountStr} today. Check your dashboard for the full picture 📊`;

  const fullMessage = topCategory
    ? `You spent ${amountStr} today. ${topCategory} is your top category. Consider reviewing your expenses and setting a budget to stay on track. Keep up the great work tracking your spending! 📊`
    : `You spent ${amountStr} today. Check your dashboard for the full spending breakdown. Regular expense tracking helps you understand your financial habits and make better decisions. 💰`;

  try {
    await ensureChannels();
    await notifee.displayNotification({
      id: `daily-summary-${userId}-${todayKey()}`,
      title: "Today's spending recap 📋",
      body: shortBody,
      android: {
        channelId: CHANNEL_DAILY,
        pressAction: { id: 'default' },
        style: {
          type: AndroidStyle.BIGTEXT,
          text: fullMessage, // Full detailed message
        },
      },
      ios: { sound: 'default' },
    });
    await AsyncStorage.setItem(key, '1');
    await incrementDailyNotifCount(userId);
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] daily summary alert failed', e);
    }
  }
}

/**
 * Budget alert — fires once per day when spending hits 80%+ of monthly budget.
 * Shows the actual percentage used so the user knows exactly where they stand.
 */
async function maybeBudgetLocalAlert(
  userId: string,
  settings: NotificationSettings,
  currentSpend: number,
  budgetLimit: number,
): Promise<void> {
  if (!settings.pushEnabled || !settings.budgetAlerts) {
    return;
  }
  if (budgetLimit <= 0) {
    return;
  }

  const pct = currentSpend / budgetLimit;
  if (pct < 0.8) {
    return;
  }

  const key = `spendwise:budget:${userId}:${todayKey()}`;
  const done = await AsyncStorage.getItem(key);
  if (done) {
    return;
  }

  if (!(await canSendLocalNotification(userId))) {
    return;
  }

  const pctUsed = Math.min(Math.round(pct * 100), 100);
  const shortBody =
    pct >= 1
      ? "Whoa! You've blown past your budget 😬 — time to pump the brakes."
      : `You've used ${pctUsed}% of your budget ⚠️ — spend wisely for the rest of the month!`;

  const fullMessage =
    pct >= 1
      ? `You've exceeded your monthly budget of ₹${budgetLimit.toLocaleString('en-IN')}. Current spending: ₹${currentSpend.toLocaleString('en-IN')}. Consider reviewing your expenses, cutting unnecessary costs, and setting stricter spending limits for next month. 💸`
      : `You've used ${pctUsed}% of your monthly budget (₹${budgetLimit.toLocaleString('en-IN')}). Current spending: ₹${currentSpend.toLocaleString('en-IN')}. You have ₹${(budgetLimit - currentSpend).toLocaleString('en-IN')} remaining. Stay mindful of your spending to avoid overspending. 🎯`;

  try {
    await ensureChannels();
    await notifee.displayNotification({
      id: `budget-${userId}-${todayKey()}`,
      title: 'Budget heads-up ⚠️',
      body: shortBody,
      android: {
        channelId: CHANNEL_ALERTS,
        pressAction: { id: 'default' },
        style: {
          type: AndroidStyle.BIGTEXT,
          text: fullMessage, // Full detailed budget message
        },
      },
      ios: { sound: 'default' },
    });
    await AsyncStorage.setItem(key, '1');
    await incrementDailyNotifCount(userId);
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] budget local alert failed', e);
    }
  }
}

/**
 * Inactivity reminder — fires once per day when no expense has been logged for 2+ days.
 */
async function maybeInactivityLocalAlert(
  userId: string,
  settings: NotificationSettings,
  ctx: {
    lastExpenseAtMs: number;
    expensesInitialized: boolean;
    expensesCount: number;
    accountCreatedAtMs: number | null;
  },
): Promise<void> {
  if (!settings.pushEnabled || !settings.inactivityNudges) {
    return;
  }
  if (!ctx.expensesInitialized) {
    return;
  }

  const twoDays = 2 * 24 * 60 * 60 * 1000;
  const now = Date.now();
  let inactive = false;

  if (ctx.lastExpenseAtMs > 0) {
    inactive = now - ctx.lastExpenseAtMs > twoDays;
  } else if (ctx.expensesCount === 0 && ctx.accountCreatedAtMs) {
    inactive = now - ctx.accountCreatedAtMs > twoDays;
  }

  if (!inactive) {
    return;
  }

  const key = `spendwise:inactivity:${userId}:${todayKey()}`;
  const done = await AsyncStorage.getItem(key);
  if (done) {
    return;
  }

  if (!(await canSendLocalNotification(userId))) {
    return;
  }

  const inactivityMessages = [
    "Hey, haven't seen you in a while 👀 — log your latest spends before they vanish!",
    "Skipping expense tracking? Your budget misses you 💔",
    "2 days, no logs. Your wallet's keeping secrets 🤫 — time to check in!",
    "Quick check-in needed! Your spending is untracked and that's lowkey risky 😅",
  ];
  const shortBody = inactivityMessages[Math.floor(Date.now() / 86_400_000) % inactivityMessages.length];

  const fullMessage = `${shortBody} Regular expense tracking helps you stay aware of your spending patterns, avoid surprises, and make better financial decisions. Take a moment to log your recent expenses and keep your budget on track. 💰`;

  try {
    await ensureChannels();
    await notifee.displayNotification({
      id: `inactivity-${userId}-${todayKey()}`,
      title: 'We miss you 👀',
      body: shortBody,
      android: {
        channelId: CHANNEL_ALERTS,
        pressAction: { id: 'default' },
        style: {
          type: AndroidStyle.BIGTEXT,
          text: fullMessage, // Full detailed inactivity message
        },
      },
      ios: { sound: 'default' },
    });
    await AsyncStorage.setItem(key, '1');
    await incrementDailyNotifCount(userId);
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] inactivity local alert failed', e);
    }
  }
}

/**
 * Saving tip — fires once when spending crosses 90%+ of budget.
 * Separate from the budget alert; fires at most once per month.
 */
async function maybeSavingTipAlert(
  userId: string,
  settings: NotificationSettings,
  currentSpend: number,
  budgetLimit: number,
): Promise<void> {
  if (!settings.pushEnabled || !settings.budgetAlerts) {
    return;
  }
  if (budgetLimit <= 0 || currentSpend / budgetLimit < 0.9) {
    return;
  }

  const monthKey = new Date().toISOString().slice(0, 7); // YYYY-MM
  const key = `spendwise:saving-tip:${userId}:${monthKey}`;
  const done = await AsyncStorage.getItem(key);
  if (done) {
    return;
  }

  if (!(await canSendLocalNotification(userId))) {
    return;
  }

  const shortBody = pickSavingTip();
  const fullMessage = `${shortBody} Remember, small changes in spending habits can lead to significant savings over time. Consider setting up automatic savings transfers or finding one area where you can cut back slightly. Every rupee saved brings you closer to your financial goals! 🎯`;

  try {
    await ensureChannels();
    await notifee.displayNotification({
      id: `saving-tip-${userId}-${monthKey}`,
      title: 'Saving tip 💡',
      body: shortBody,
      android: {
        channelId: CHANNEL_ALERTS,
        pressAction: { id: 'default' },
        style: {
          type: AndroidStyle.BIGTEXT,
          text: fullMessage, // Full detailed saving tip
        },
      },
      ios: { sound: 'default' },
    });
    await AsyncStorage.setItem(key, '1');
    await incrementDailyNotifCount(userId);
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] saving tip alert failed', e);
    }
  }
}

/**
 * Streak celebration: congratulate when user hits meaningful milestones.
 * Fires once per milestone per day.
 */
async function maybeStreakMilestoneAlert(
  userId: string,
  settings: NotificationSettings,
  streakDays: number,
): Promise<void> {
  if (!settings.pushEnabled || !settings.expenseReminders) return;
  if (streakDays <= 0) return;
  const milestones = [3, 7, 14, 21, 30, 45, 60, 90];
  if (!milestones.includes(streakDays)) return;
  if (!(await canSendLocalNotification(userId))) return;

  const key = `spendwise:streak-milestone:${userId}:${streakDays}:${todayKey()}`;
  const done = await AsyncStorage.getItem(key);
  if (done) return;

  try {
    await ensureChannels();
    const milestoneBody =
      streakDays >= 60
        ? `${streakDays} days strong! Your money discipline is elite.`
        : streakDays >= 30
          ? `${streakDays}-day streak unlocked. Real consistency, real progress.`
          : `${streakDays}-day streak! Keep the habit alive with one quick log daily.`;
    await notifee.displayNotification({
      id: `streak-milestone-${userId}-${streakDays}-${todayKey()}`,
      title: 'Streak unlocked 🔥',
      body: milestoneBody,
      android: {
        channelId: CHANNEL_ALERTS,
        pressAction: { id: 'default' },
      },
      ios: { sound: 'default' },
    });
    await AsyncStorage.setItem(key, '1');
    await incrementDailyNotifCount(userId);
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] streak milestone alert failed', e);
    }
  }
}

/**
 * Streak risk reminder: if user has a streak and hasn't logged today yet.
 * Fires in evening window, once/day.
 */
async function maybeStreakRiskAlert(
  userId: string,
  settings: NotificationSettings,
  streakDays: number,
  lastLoggedDate: string | null,
): Promise<void> {
  if (!settings.pushEnabled || !settings.expenseReminders) return;
  if (streakDays < 2 || !lastLoggedDate) return;
  if (!isInDailySummaryWindow()) return;
  if (!(await canSendLocalNotification(userId))) return;

  const last = parseDateKey(lastLoggedDate);
  if (!last) return;
  const today = new Date();
  const diff = dayDiff(last, today);
  if (diff !== 1) return;

  const key = `spendwise:streak-risk:${userId}:${todayKey()}`;
  const done = await AsyncStorage.getItem(key);
  if (done) return;

  try {
    await ensureChannels();
    await notifee.displayNotification({
      id: `streak-risk-${userId}-${todayKey()}`,
      title: 'Protect your streak 💪',
      body: `You are on a ${streakDays}-day streak. Add one entry today to keep the momentum.`,
      android: {
        channelId: CHANNEL_DAILY,
        pressAction: { id: 'default' },
      },
      ios: { sound: 'default' },
    });
    await AsyncStorage.setItem(key, '1');
    await incrementDailyNotifCount(userId);
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] streak risk alert failed', e);
    }
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

export type PushSyncContext = {
  lastExpenseAtMs: number;
  currentMonthSpend: number;
  monthlyBudgetLimit: number;
  expensesInitialized: boolean;
  expensesCount: number;
  accountCreatedAtMs: number | null;
  /** Total amount spent today (expenses only). */
  todaySpend: number;
  /** Name of the top spending category this month, or null if no data. */
  topCategory: string | null;
  streakDays: number;
  lastLoggedDate: string | null;
};

/**
 * Token, OS permission, FCM registration, daily Notifee schedule.
 * Call only when notification settings or known FCM token *identity* changes (not on each expense).
 */
export async function syncPushInfrastructure(
  userId: string,
  settings: NotificationSettings,
  knownFirestoreFcmToken?: string | null,
): Promise<void> {
  try {
    attachForegroundMessagingListener();

    if (!settings.pushEnabled) {
      await cancelDailyReminder();
      try {
        await messaging().deleteToken();
      } catch (e) {
        if (__DEV__) {
          console.warn('[HisabWise][FCM] deleteToken (disabled push)', e);
        }
      }
      try {
        await updateUserFcmToken(userId, null);
      } catch (e) {
        if (__DEV__) {
          console.warn('[HisabWise][FCM] clear token failed', e);
        }
      }
      return;
    }

    const granted = await requestNotificationPermission();
    if (!granted) {
      await cancelDailyReminder();
      try {
        await updateUserFcmToken(userId, null);
      } catch (e) {
        if (__DEV__) {
          console.warn('[HisabWise][FCM] clear token after permission denied', e);
        }
      }
      return;
    }

    await registerFcmToken(userId, knownFirestoreFcmToken ?? undefined);
    await scheduleDailyExpenseReminder(settings.reminderHourLocal, settings.expenseReminders);
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] syncPushInfrastructure failed', e);
    }
  }
}

/**
 * Smart engagement alerts — call when app is active (resume or after load), throttled in UI.
 * Order: daily summary → budget alert → saving tip → inactivity (priority order).
 * Each individual alert guards its own 10 PM + daily-cap check.
 */
export async function runLocalEngagementAlerts(
  userId: string,
  settings: NotificationSettings,
  ctx: PushSyncContext,
): Promise<void> {
  try {
    if (!settings.pushEnabled) {
      return;
    }
    if (AppState.currentState !== 'active') {
      return;
    }

    // Run in priority order — each function guards the daily cap internally
    await maybeDailySummaryAlert(userId, settings, ctx.todaySpend, ctx.topCategory);
    await maybeBudgetLocalAlert(userId, settings, ctx.currentMonthSpend, ctx.monthlyBudgetLimit);
    await maybeSavingTipAlert(userId, settings, ctx.currentMonthSpend, ctx.monthlyBudgetLimit);
    await maybeStreakMilestoneAlert(userId, settings, ctx.streakDays);
    await maybeStreakRiskAlert(userId, settings, ctx.streakDays, ctx.lastLoggedDate);
    await maybeInactivityLocalAlert(userId, settings, {
      lastExpenseAtMs: ctx.lastExpenseAtMs,
      expensesInitialized: ctx.expensesInitialized,
      expensesCount: ctx.expensesCount,
      accountCreatedAtMs: ctx.accountCreatedAtMs,
    });
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] runLocalEngagementAlerts failed', e);
    }
  }
}

/** @deprecated Prefer syncPushInfrastructure + runLocalEngagementAlerts separately */
export async function syncPushNotificationsForUser(
  userId: string,
  settings: NotificationSettings,
  ctx: PushSyncContext,
  knownFirestoreFcmToken?: string | null,
): Promise<void> {
  await syncPushInfrastructure(userId, settings, knownFirestoreFcmToken);
  await runLocalEngagementAlerts(userId, settings, ctx);
}

export async function teardownPushNotifications(userId: string): Promise<void> {
  detachForegroundMessagingListener();
  await cancelDailyReminder();
  try {
    await messaging().deleteToken();
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] deleteToken on teardown', e);
    }
  }
  try {
    await updateUserFcmToken(userId, null);
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][FCM] clear token on teardown', e);
    }
  }
}
