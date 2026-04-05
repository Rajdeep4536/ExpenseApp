/**
 * Loaded from root index.js before the app mounts.
 * Handles data-only FCM messages while the app is backgrounded / quit.
 * Registered exactly once to avoid duplicate handlers (e.g. Fast Refresh).
 */
import notifee, { AndroidImportance } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import { Platform } from 'react-native';

let backgroundHandlerRegistered = false;

async function ensureRemoteChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  try {
    await notifee.createChannel({
      id: 'spendwise_remote',
      name: 'Updates & summaries',
      importance: AndroidImportance.DEFAULT,
    });
  } catch (e) {
    if (__DEV__) {
      console.warn('[SpendWise][FCM] background ensureRemoteChannel', e);
    }
  }
}

export function registerBackgroundMessaging(): void {
  if (backgroundHandlerRegistered) {
    if (__DEV__) {
      console.log('[SpendWise][FCM] Background handler already registered — skip');
    }
    return;
  }
  backgroundHandlerRegistered = true;

  messaging().setBackgroundMessageHandler(async remoteMessage => {
    try {
      if (!remoteMessage) {
        return;
      }
      if (remoteMessage.notification?.title || remoteMessage.notification?.body) {
        return;
      }
      await ensureRemoteChannel();
      const raw = remoteMessage.data;
      const data = raw && typeof raw === 'object' ? raw : {};
      const title =
        (typeof data.title === 'string' && data.title) || 'SpendWise';
      const body = typeof data.body === 'string' ? data.body : '';
      if (!body) {
        return;
      }
      await notifee.displayNotification({
        title,
        body,
        data: data as Record<string, string>,
        android: {
          channelId: 'spendwise_remote',
          pressAction: { id: 'default' },
        },
      });
    } catch (e) {
      if (__DEV__) {
        console.warn('[SpendWise][FCM] Background message handler error', e);
      }
    }
  });
}
