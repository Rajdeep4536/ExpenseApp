/**
 * Push + local notifications (FCM + Notifee).
 *
 * Performance: infrastructure sync (token, permissions, daily trigger) runs ONLY when
 * notification settings / FCM token identity change — not on every expense update.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee, {
  AndroidImportance,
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

/** Avoid re-creating the same Notifee daily trigger on every sync (native churn + lag). */
let lastDailyScheduleKey: string | null = null;

let foregroundUnsubscribe: (() => void) | null = null;

function pickDailyBody(): string {
  const i = Math.floor(Date.now() / 86_400_000) % DAILY_BODIES.length;
  return DAILY_BODIES[i];
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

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
      console.warn('[SpendWise][FCM] ensureChannels failed', e);
    }
  }
}

async function requestMessagingPermissionSafe(): Promise<void> {
  try {
    await messaging().requestPermission();
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] messaging.requestPermission', e);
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
        console.warn('[SpendWise][FCM] POST_NOTIFICATIONS request failed', e);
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
      console.warn('[SpendWise][FCM] notifee.requestPermission failed', e);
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
      (typeof data.title === 'string' ? data.title : 'SpendWise');
    const body =
      remoteMessage.notification?.body ?? (typeof data.body === 'string' ? data.body : '');

    if (!body || typeof body !== 'string') {
      return;
    }

    await notifee.displayNotification({
      title: typeof title === 'string' ? title : 'SpendWise',
      body,
      data: data as Record<string, string | number | object>,
      android: {
        channelId: CHANNEL_REMOTE,
        pressAction: { id: 'default' },
      },
      ios: { foregroundPresentationOptions: { banner: true, sound: true, badge: true } },
    });
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] displayRemoteNotification failed', e);
    }
  }
}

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
          console.warn('[SpendWise][FCM] onMessage handler error', e);
        }
      }
    });
    if (__DEV__) {
      console.log('[SpendWise][FCM] Foreground onMessage attached');
    }
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] attachForegroundMessagingListener failed', e);
    }
  }
}

export function detachForegroundMessagingListener(): void {
  try {
    foregroundUnsubscribe?.();
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] detachForegroundMessagingListener', e);
    }
  } finally {
    foregroundUnsubscribe = null;
    if (__DEV__) {
      console.log('[SpendWise][FCM] Foreground onMessage detached');
    }
  }
}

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

  const h = Math.min(23, Math.max(0, Math.floor(hourLocal)));
  const scheduleKey = `daily:${h}`;
  if (lastDailyScheduleKey === scheduleKey) {
    if (__DEV__) {
      console.log('[SpendWise][FCM] Daily trigger unchanged — skip reschedule');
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
      console.log('[SpendWise][FCM] Daily reminder scheduled', scheduleKey);
    }
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] scheduleDailyExpenseReminder failed', e);
    }
  }
}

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
          console.warn('[SpendWise][FCM] registerDeviceForRemoteMessages', e);
        }
      }
    }

    let token: string | null = null;
    try {
      const t = await messaging().getToken();
      token = typeof t === 'string' && t.length > 0 ? t : null;
    } catch (e) {
      if (__DEV__) {
        console.warn('[SpendWise][FCM] getToken failed', e);
      }
      return null;
    }

    if (!token) {
      return null;
    }

    if (knownFirestoreToken === token) {
      if (__DEV__) {
        console.log('[SpendWise][FCM] Token matches Firestore — skip write');
      }
      return token;
    }

    try {
      await updateUserFcmToken(userId, token);
    } catch (e) {
      if (__DEV__) {
        console.warn('[SpendWise][FCM] updateUserFcmToken failed', e);
      }
    }
    return token;
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] registerFcmToken unexpected error', e);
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
          console.log('[SpendWise][FCM] onTokenRefresh');
        }
        await updateUserFcmToken(userId, newToken);
      } catch (e) {
        if (__DEV__) {
          console.warn('[SpendWise][FCM] onTokenRefresh save failed', e);
        }
      }
    });
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] onTokenRefresh subscribe failed', e);
    }
    return () => {};
  }
}

async function maybeBudgetLocalAlert(
  userId: string,
  settings: NotificationSettings,
  currentSpend: number,
  budgetLimit: number,
): Promise<void> {
  if (!settings.pushEnabled || !settings.budgetAlerts) {
    return;
  }
  if (budgetLimit <= 0 || currentSpend <= budgetLimit) {
    return;
  }

  const key = `spendwise:budget:${userId}:${todayKey()}`;
  const done = await AsyncStorage.getItem(key);
  if (done) {
    return;
  }

  try {
    await ensureChannels();
    await notifee.displayNotification({
      id: `budget-${userId}-${todayKey()}`,
      title: 'Budget heads-up ⚠️',
      body: "Hey! You've crossed your monthly budget ⚠️",
      android: { channelId: CHANNEL_ALERTS, pressAction: { id: 'default' } },
      ios: { sound: 'default' },
    });
    await AsyncStorage.setItem(key, '1');
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] budget local alert failed', e);
    }
  }
}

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

  try {
    await ensureChannels();
    await notifee.displayNotification({
      id: `inactivity-${userId}-${todayKey()}`,
      title: 'We miss you 👀',
      body: 'Track your spending now!',
      android: { channelId: CHANNEL_ALERTS, pressAction: { id: 'default' } },
      ios: { sound: 'default' },
    });
    await AsyncStorage.setItem(key, '1');
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] inactivity local alert failed', e);
    }
  }
}

export type PushSyncContext = {
  lastExpenseAtMs: number;
  currentMonthSpend: number;
  monthlyBudgetLimit: number;
  expensesInitialized: boolean;
  expensesCount: number;
  accountCreatedAtMs: number | null;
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
          console.warn('[SpendWise][FCM] deleteToken (disabled push)', e);
        }
      }
      try {
        await updateUserFcmToken(userId, null);
      } catch (e) {
        if (__DEV__) {
          console.warn('[SpendWise][FCM] clear token failed', e);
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
          console.warn('[SpendWise][FCM] clear token after permission denied', e);
        }
      }
      return;
    }

    await registerFcmToken(userId, knownFirestoreFcmToken ?? undefined);
    await scheduleDailyExpenseReminder(settings.reminderHourLocal, settings.expenseReminders);
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] syncPushInfrastructure failed', e);
    }
  }
}

/**
 * Budget / inactivity nudges — call when app is active (resume or after load), throttled in UI.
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
    await maybeBudgetLocalAlert(userId, settings, ctx.currentMonthSpend, ctx.monthlyBudgetLimit);
    await maybeInactivityLocalAlert(userId, settings, {
      lastExpenseAtMs: ctx.lastExpenseAtMs,
      expensesInitialized: ctx.expensesInitialized,
      expensesCount: ctx.expensesCount,
      accountCreatedAtMs: ctx.accountCreatedAtMs,
    });
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] runLocalEngagementAlerts failed', e);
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
      console.warn('[SpendWise][FCM] deleteToken on teardown', e);
    }
  }
  try {
    await updateUserFcmToken(userId, null);
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] clear token on teardown', e);
    }
  }
}
