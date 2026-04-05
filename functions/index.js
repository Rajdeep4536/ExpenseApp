/**
 * Sample Cloud Functions for SpendWise FCM (deploy separately).
 *
 * Prerequisites:
 * - Blaze plan for scheduled functions (or use emulator locally).
 * - firebase-admin can access Firestore; users must have `fcmToken` + `notifications` fields
 *   written by the mobile app.
 *
 * Weekly insight: reads users with weeklyReports + pushEnabled, sends data message.
 * Inactivity / budget: outline below — full logic needs expense aggregation queries.
 */

const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');

initializeApp();
const db = getFirestore();
const messaging = getMessaging();

const WEEKLY_CRON = '0 10 * * 1'; // Mondays 10:00 UTC — adjust timezone as needed

exports.sendWeeklySpendInsight = onSchedule(
  {
    schedule: WEEKLY_CRON,
    timeZone: 'Asia/Kolkata',
    memory: '256MiB',
  },
  async () => {
    const snapshot = await db.collection('users').where('notifications.weeklyReports', '==', true).limit(500).get();

    const tasks = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      if (!data.notifications?.pushEnabled) {
        return;
      }
      const token = data.fcmToken;
      if (!token) {
        return;
      }

      // Replace with real weekly total from your analytics collection or aggregated field.
      const amount = typeof data.lastWeekSpendPreview === 'number' ? data.lastWeekSpendPreview : 0;

      tasks.push(
        messaging
          .send({
            token,
            notification: {
              title: 'Weekly money recap 📊',
              body: `You spent about ₹${amount} this week. Tap to open Insights.`,
            },
            data: {
              type: 'weekly_insight',
              screen: 'Insights',
            },
            android: { priority: 'high' },
            apns: { payload: { aps: { sound: 'default' } } },
          })
          .catch(() => {
            // Drop invalid tokens in production via admin.messaging().deleteToken or mark user doc
          }),
      );
    });

    await Promise.all(tasks);
  },
);

/**
 * Optional: scheduled job to flag inactive users — pseudo-code.
 *
 * 1. Query expenses grouped by userId with max(date) < now-2d OR use a Cloud Function
 *    trigger on expense writes to maintain `users/{uid}/lastExpenseAt`.
 * 2. For matches where notifications.inactivityNudges && pushEnabled, send:
 *    messaging.send({ token, notification: { title: 'We miss you 👀', body: '...' } });
 */
