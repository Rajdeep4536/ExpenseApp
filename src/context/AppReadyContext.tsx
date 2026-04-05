import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { AppBootstrapLoading } from '../components/AppBootstrapLoading';
import type { BootstrapPhase } from '../components/AppBootstrapLoading';
import { useUserProfile } from '../screens/profile/useUserProfile';
import { selectExpensesSettled, useExpenseStore } from '../store/expenseStore';

/** Short beat after data is ready so the UI doesn’t flash (still feels responsive with animated loader). */
const MAIN_UI_REVEAL_DELAY_MS = 220;

export type AppReadyContextValue = {
  /** Profile resolved + expense listener has delivered first snapshot (or failed with error). */
  isDataLoaded: boolean;
  /** Main tab UI is visible (includes reveal delay after `isDataLoaded`). */
  isAppReady: boolean;
};

const AppReadyContext = createContext<AppReadyContextValue>({
  isAppReady: false,
  isDataLoaded: false,
});

export function useAppReady() {
  return useContext(AppReadyContext);
}

/**
 * Blocks main navigation until user profile and expense sync have settled, then optional delay.
 * Prevents first-launch flashes of wrong totals and reduces race-related crashes.
 */
export function AppReadyGate({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { loading: profileLoading } = useUserProfile();
  const expensesSettled = useExpenseStore(selectExpensesSettled);

  const rawReady = Boolean(user?.uid) && !profileLoading && expensesSettled;
  const [revealMainUi, setRevealMainUi] = useState(false);

  const bootstrapPhase = useMemo((): BootstrapPhase => {
    if (rawReady && !revealMainUi) {
      return 'almost';
    }
    if (profileLoading) {
      return 'profile';
    }
    return 'expenses';
  }, [rawReady, revealMainUi, profileLoading]);

  useEffect(() => {
    if (!rawReady) {
      setRevealMainUi(false);
      return;
    }
    const t = setTimeout(() => setRevealMainUi(true), MAIN_UI_REVEAL_DELAY_MS);
    return () => clearTimeout(t);
  }, [rawReady]);

  const value = useMemo<AppReadyContextValue>(
    () => ({
      isDataLoaded: rawReady,
      isAppReady: rawReady && revealMainUi,
    }),
    [rawReady, revealMainUi],
  );

  const showMain = rawReady && revealMainUi;

  return (
    <AppReadyContext.Provider value={value}>
      {showMain ? children : <AppBootstrapLoading phase={bootstrapPhase} />}
    </AppReadyContext.Provider>
  );
}
