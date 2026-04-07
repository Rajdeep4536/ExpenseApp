import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { NotificationSettings } from '../types/profile';

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  pushEnabled: true,
  expenseReminders: true,
  budgetAlerts: true,
  weeklyReports: true,
  inactivityNudges: true,
  reminderHourLocal: 19,
};

export const getProfileNameFromUser = (
  user: Pick<FirebaseAuthTypes.User, 'displayName' | 'email'> | null,
) => {
  if (user?.displayName?.trim()) {
    return user.displayName.trim();
  }

  if (user?.email?.trim()) {
    const [localPart] = user.email.split('@');
    const normalized = localPart.replace(/[._-]+/g, ' ').trim();

    if (normalized.length > 0) {
      return normalized
        .split(' ')
        .filter(Boolean)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
    }
  }

  return 'HisabWise User';
};

export const getProfileInitials = (name?: string, email?: string | null) => {
  const source = (name?.trim() || email?.trim() || 'HisabWise').replace(/[^a-zA-Z0-9 ]/g, ' ');
  const parts = source.split(' ').filter(Boolean).slice(0, 2);

  if (parts.length === 0) {
    return 'SW';
  }

  return parts.map(part => part.charAt(0).toUpperCase()).join('');
};

export const sanitizePhoneNumber = (value?: string) => value?.trim() ?? '';

export const sanitizeProfileText = (value?: string) => value?.trim() ?? '';

export const getTopCategoryLabel = (category?: string) =>
  category?.trim() ? category : 'No expenses yet';
