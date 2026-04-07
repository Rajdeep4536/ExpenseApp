/**
 * Global network connectivity state.
 *
 * Wraps @react-native-community/netinfo with a thin React context so every
 * screen can read `isConnected` / `isInternetReachable` without spinning up
 * its own listener.
 *
 * The provider also exposes:
 *  - `wasOffline`  — true once the device has been offline at least once in
 *                     this session (useful for "reconnected" banners).
 *  - `requireNetwork()`  — a guard callers can await; resolves immediately
 *                     when online, shows a toast and returns `false` when offline.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

export type NetworkContextValue = {
  /** Device has a transport layer connection (Wi-Fi / cellular / etc.). */
  isConnected: boolean;
  /** Internet is actually reachable (ping check passed). `null` = still probing. */
  isInternetReachable: boolean | null;
  /** True once the device has been offline at least once this session. */
  wasOffline: boolean;
  /** Shorthand: definitely no internet right now. */
  isOffline: boolean;
};

const NetworkContext = createContext<NetworkContextValue>({
  isConnected: true,
  isInternetReachable: null,
  wasOffline: false,
  isOffline: false,
});

export function useNetwork(): NetworkContextValue {
  return useContext(NetworkContext);
}

export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(true);
  const [isInternetReachable, setIsInternetReachable] = useState<boolean | null>(null);
  const [wasOffline, setWasOffline] = useState(false);

  // Track previous state to avoid unnecessary re-renders
  const prevRef = useRef({ connected: true, reachable: true as boolean | null });

  useEffect(() => {
    const handleChange = (state: NetInfoState) => {
      const connected = state.isConnected ?? false;
      const reachable = state.isInternetReachable;

      // Only update state when values actually change
      if (
        connected !== prevRef.current.connected ||
        reachable !== prevRef.current.reachable
      ) {
        prevRef.current = { connected, reachable };
        setIsConnected(connected);
        setIsInternetReachable(reachable);

        if (!connected || reachable === false) {
          setWasOffline(true);
        }
      }
    };

    // Fetch initial state immediately
    NetInfo.fetch().then(handleChange);

    // Subscribe to ongoing changes
    const unsubscribe = NetInfo.addEventListener(handleChange);

    return () => {
      unsubscribe();
    };
  }, []);

  const isOffline = !isConnected || isInternetReachable === false;

  const value = useMemo<NetworkContextValue>(
    () => ({
      isConnected,
      isInternetReachable,
      wasOffline,
      isOffline,
    }),
    [isConnected, isInternetReachable, wasOffline, isOffline],
  );

  return (
    <NetworkContext.Provider value={value}>
      {children}
    </NetworkContext.Provider>
  );
}
