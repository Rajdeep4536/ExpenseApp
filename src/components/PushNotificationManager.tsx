import React, { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useExpenseStore } from '../store/expenseStore';
import { Expense } from '../types/expense';
import { parseExpenseDate } from '../utils/expenseDisplay';
import {
  subscribeToTokenRefresh,
  syncPushNotificationsForUser,
} from '../services/notificationService';
import { useUserProfile } from '../screens/profile/useUserProfile';

function latestExpenseTimestamp(expenses: Expense[]): number {
  let max = 0;
  for (const expense of expenses) {
    const t = parseExpenseDate(expense.date).getTime();
    if (!Number.isNaN(t)) {
      max = Math.max(max, t);
    }
  }
  return max;
}

/**
 * Registers FCM, persists token to Firestore, schedules local daily reminders,
 * and shows contextual local alerts. Effect deps avoid the whole `profile`
 * object so Firestore token writes (updating `updatedAt`) do not retrigger loops.
 */
export function PushNotificationManager() {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const expenses = useExpenseStore(s => s.expenses);
  const initialized = useExpenseStore(s => s.initialized);
  const currentMonthExpenses = useExpenseStore(s => s.currentMonthExpenses);

  const settingsKey = profile ? JSON.stringify(profile.notifications) : '';
  const lastExpenseAtMs = latestExpenseTimestamp(expenses);
  const tokenUnsubRef = useRef<(() => void) | null>(null);

  const monthlyBudgetLimit = profile?.monthlyBudgetLimit ?? 0;
  const accountCreatedAt = profile?.createdAt ?? null;
  const knownFcmToken = profile?.fcmToken;

  const ctxRef = useRef({
    lastExpenseAtMs: 0,
    currentMonthExpenses: 0,
    initialized: false,
    expensesCount: 0,
  });
  ctxRef.current = {
    lastExpenseAtMs,
    currentMonthExpenses,
    initialized,
    expensesCount: expenses.length,
  };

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

    const timer = setTimeout(() => {
      syncPushNotificationsForUser(
        uid,
        notifications,
        {
          lastExpenseAtMs,
          currentMonthSpend: currentMonthExpenses,
          monthlyBudgetLimit,
          expensesInitialized: initialized,
          expensesCount: expenses.length,
          accountCreatedAtMs: accountCreatedAt,
        },
        knownFcmToken ?? null,
      ).catch(() => {});
    }, 500);

    return () => clearTimeout(timer);
  }, [
    user?.uid,
    settingsKey,
    monthlyBudgetLimit,
    accountCreatedAt,
    knownFcmToken,
    lastExpenseAtMs,
    currentMonthExpenses,
    initialized,
    expenses.length,
  ]);

  useEffect(() => {
    if (!user?.uid || !profile?.notifications) {
      return;
    }

    const uid = user.uid;
    const notifications = profile.notifications;
    const budget = profile.monthlyBudgetLimit;
    const createdAt = profile.createdAt;
    const fcm = profile.fcmToken;

    const sub = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        return;
      }
      const c = ctxRef.current;
      syncPushNotificationsForUser(
        uid,
        notifications,
        {
          lastExpenseAtMs: c.lastExpenseAtMs,
          currentMonthSpend: c.currentMonthExpenses,
          monthlyBudgetLimit: budget,
          expensesInitialized: c.initialized,
          expensesCount: c.expensesCount,
          accountCreatedAtMs: createdAt,
        },
        fcm ?? null,
      ).catch(() => {});
    });

    return () => sub.remove();
  }, [user?.uid, settingsKey, monthlyBudgetLimit, accountCreatedAt, knownFcmToken]);

  return null;
}
