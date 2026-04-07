/**
 * Hook that provides a guard function for network-dependent actions.
 *
 * Usage:
 *   const { requireNetwork } = useNetworkGuard();
 *
 *   const handleSave = async () => {
 *     if (!requireNetwork()) return;
 *     await saveToFirestore(…);
 *   };
 */

import { useCallback } from 'react';
import { useNetwork } from '../context/NetworkContext';
import { useFeedback } from '../feedback/FeedbackProvider';

const DEFAULT_MESSAGE = 'You are offline. Please check your internet connection and try again.';

export function useNetworkGuard() {
  const { isOffline } = useNetwork();
  const { showError } = useFeedback();

  /**
   * Returns `true` if the device is online.
   * Shows an error toast and returns `false` if offline.
   */
  const requireNetwork = useCallback(
    (message?: string): boolean => {
      if (isOffline) {
        showError(message ?? DEFAULT_MESSAGE);
        return false;
      }
      return true;
    },
    [isOffline, showError],
  );

  return { isOffline, requireNetwork };
}
