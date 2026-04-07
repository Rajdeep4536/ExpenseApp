import React, { useEffect, useMemo, useRef } from 'react';
import { AppState, InteractionManager } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useExpenseStore } from '../store/expenseStore';
import {
  runLocalEngagementAlerts,
  subscribeToTokenRefresh,
  syncPushInfrastructure,
} from '../services/notificationService';
import type { PushSyncContext } from '../services/notificationService';
import { useUserProfile } from '../screens/profile/useUserProfile';

const LOCAL_ALERT_THROTTLE_MS = 90_000;

/**
 * Registers FCM, persists token to Firestore, schedules local daily reminders.
 * Heavy `syncPushInfrastructure` runs only when notification settings / known FCM token change.
 * Smart local alerts (daily summary, budget, inactivity, saving tip) run on a throttled schedule.
 */
export function PushNotificationManager() {
  const { user } = useAuth();
  const { profile } = useUserProfile();

  const latestExpenseAtMs = useExpenseStore(s => s.latestExpenseAtMs);
  const initialized = useExpenseStore(s => s.initialized);
  const currentMonthExpenses = useExpenseStore(s => s.currentMonthExpenses);
  const expensesCount = useExpenseStore(s => s.expenses.length);
  const categoryBreakdown = useExpenseStore(s => s.categoryBreakdown);

  // Compute today's expense total from the full transaction list
  const expenses = useExpenseStore(s => s.expenses);
  const todaySpend = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    return expenses
      .filter(t => t.type === 'expense' && t.date === todayStr)
      .reduce((sum, t) => sum + t.amount, 0);
  }, [expenses]);

  // Top spending category this month (first entry in sorted breakdown)
  const topCategory = categoryBreakdown.length > 0 ? (categoryBreakdown[0].name ?? null) : null;

  const settingsKey = profile ? JSON.stringify(profile.notifications) : '';
  const tokenUnsubRef = useRef<(() => void) | null>(null);

  const monthlyBudgetLimit = profile?.monthlyBudgetLimit ?? 0;
  const accountCreatedAt = profile?.createdAt ?? null;
  const knownFcmToken = profile?.fcmToken;
  const streakDays = profile?.streakDays ?? 0;
  const lastLoggedDate = profile?.lastLoggedDate ?? null;

  const userRef = useRef(user);
  const notificationsRef = useRef(profile?.notifications);
  userRef.current = user;
  notificationsRef.current = profile?.notifications;

  const ctxRef = useRef<PushSyncContext>({
    lastExpenseAtMs: 0,
    currentMonthSpend: 0,
    monthlyBudgetLimit: 0,
    expensesInitialized: false,
    expensesCount: 0,
    accountCreatedAtMs: null,
    todaySpend: 0,
    topCategory: null,
    streakDays: 0,
    lastLoggedDate: null,
  });
  ctxRef.current = {
    lastExpenseAtMs: latestExpenseAtMs,
    currentMonthSpend: currentMonthExpenses,
    monthlyBudgetLimit,
    expensesInitialized: initialized,
    expensesCount,
    accountCreatedAtMs: accountCreatedAt,
    todaySpend,
    topCategory,
    streakDays,
    lastLoggedDate,
  };

  const lastLocalAlertAtRef = useRef(0);
  const localBootRef = useRef(false);

  const triggerLocalAlertsIfDue = () => {
    const uid = userRef.current?.uid;
    const notifications = notificationsRef.current;
    if (!uid || !notifications) {
      return;
    }
    const now = Date.now();
    if (now - lastLocalAlertAtRef.current < LOCAL_ALERT_THROTTLE_MS) {
      return;
    }
    lastLocalAlertAtRef.current = now;
    runLocalEngagementAlerts(uid, notifications, ctxRef.current).catch(() => {});
  };

  useEffect(() => {
    localBootRef.current = false;
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid) {
      tokenUnsubRef.current?.();
      tokenUnsubRef.current = null;
      return;
    }
    tokenUnsubRef.current?.();
    tokenUnsubRef.current = subscribeToTokenRefresh(user.uid);
    return () => {
      tokenUnsubRef.current?.();
      tokenUnsubRef.current = null;
    };
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid || !profile?.notifications) {
      return;
    }

    const uid = user.uid;
    const notifications = profile.notifications;

    const task = InteractionManager.runAfterInteractions(() => {
      syncPushInfrastructure(uid, notifications, knownFcmToken ?? null).catch(() => {});
    });

    return () => {
      task.cancel?.();
    };
  }, [user?.uid, settingsKey, knownFcmToken]);

  useEffect(() => {
    if (!user?.uid || !profile?.notifications) {
      return;
    }
    if (!initialized) {
      return;
    }
    if (localBootRef.current) {
      return;
    }
    localBootRef.current = true;

    const t = setTimeout(() => {
      triggerLocalAlertsIfDue();
    }, 2000);

    return () => clearTimeout(t);
  }, [user?.uid, settingsKey, initialized]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        return;
      }
      triggerLocalAlertsIfDue();
    });

    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!user?.uid || !profile?.notifications || !initialized) {
      return;
    }
    triggerLocalAlertsIfDue();
  }, [
    user?.uid,
    settingsKey,
    initialized,
    currentMonthExpenses,
    todaySpend,
    categoryBreakdown,
    expensesCount,
    latestExpenseAtMs,
    streakDays,
    lastLoggedDate,
  ]);

  return null;
}
