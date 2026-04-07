import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AnimatedScreen } from '../../components/AnimatedScreen';
import { useBackToProfileOnHardwareBack } from './useBackToProfileOnHardwareBack';
import { AppCard } from '../../components/AppCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PressableScale } from '../../components/PressableScale';
import { ChevronLeftIcon } from '../../components/icons/AppIcons';
import { ToggleSwitch } from '../../components/profile/ToggleSwitch';
import { requestNotificationPermission } from '../../services/notificationService';
import { updateNotificationSettings } from '../../services/profileService';
import { useTheme } from '../../theme/ThemeContext';
import { NotificationSettings } from '../../types/profile';
import { radius, spacing } from '../../theme/theme';
import { useUserProfile } from './useUserProfile';
import { useFeedback } from '../../feedback/FeedbackProvider';

const REMINDER_PRESETS: { label: string; hour: number }[] = [
  { label: '6 PM', hour: 18 },
  { label: '7 PM', hour: 19 },
  { label: '8 PM', hour: 20 },
  { label: '9 PM', hour: 21 },
];

export function NotificationsSettingsScreen() {
  const navigation = useNavigation<any>();
  useBackToProfileOnHardwareBack();
  const { theme } = useTheme();
  const { showError, showInfo } = useFeedback();
  const { error, profile, user } = useUserProfile();
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setSettings(profile.notifications);
    }
  }, [profile]);

  const persist = async (next: NotificationSettings) => {
    if (!user) {
      return;
    }
    const previous = settings;
    setSettings(next);
    try {
      setIsSaving(true);
      await updateNotificationSettings(user.uid, next);
    } catch {
      setSettings(previous ?? next);
      showError('Unable to update settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = async (key: keyof NotificationSettings, value: boolean) => {
    if (!user || !settings) {
      return;
    }

    if (key === 'pushEnabled' && value) {
      const allowed = await requestNotificationPermission();
      if (!allowed) {
        showInfo('Enable notifications in device settings to receive reminders and alerts.');
      }
    }

    await persist({ ...settings, [key]: value });
  };

  const handleReminderHour = async (hour: number) => {
    if (!user || !settings || isSaving) {
      return;
    }
    await persist({ ...settings, reminderHourLocal: hour });
  };

  const masterOff = !settings?.pushEnabled;

  return (
    <ScreenContainer>
      <AnimatedScreen preset="modal">
        <View style={styles.topRow}>
          <PressableScale onPress={() => navigation.navigate('Profile')} style={styles.backButton}>
            <View style={[styles.iconButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <ChevronLeftIcon color={theme.colors.text} size={18} />
            </View>
          </PressableScale>
          <View style={styles.titleWrap}>
            <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Settings</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Notifications</Text>
          </View>
        </View>

        <AppCard style={styles.card}>
          <ToggleSwitch
            description="Master switch for push, daily nudges, and server alerts (when enabled)."
            disabled={!settings || isSaving}
            label="All notifications"
            onValueChange={value => handleToggle('pushEnabled', value)}
            value={settings?.pushEnabled ?? false}
          />
        </AppCard>

        <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>Daily reminder (local)</Text>
        <AppCard style={styles.card}>
          <ToggleSwitch
            description="Friendly evening ping to log today’s spends."
            disabled={!settings || isSaving || masterOff}
            label="Expense reminders"
            onValueChange={value => handleToggle('expenseReminders', value)}
            value={settings?.expenseReminders ?? false}
          />
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <Text style={[styles.presetTitle, { color: theme.colors.text }]}>Reminder time</Text>
          <View style={styles.presetRow}>
            {REMINDER_PRESETS.map(preset => {
              const selected = settings?.reminderHourLocal === preset.hour;
              return (
                <Pressable
                  key={preset.hour}
                  disabled={!settings || isSaving || masterOff || !settings.expenseReminders}
                  onPress={() => handleReminderHour(preset.hour)}
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor: selected ? theme.colors.primary : theme.colors.surfaceAlt,
                      borderColor: selected ? theme.colors.primary : theme.colors.border,
                      opacity: masterOff || !settings?.expenseReminders ? 0.45 : 1,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.presetChipText,
                      { color: selected ? '#FFFFFF' : theme.colors.text },
                    ]}>
                    {preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </AppCard>

        <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>Smart alerts</Text>
        <AppCard style={styles.card}>
          <ToggleSwitch
            description="When you’re over your monthly budget (once per day while using the app)."
            disabled={!settings || isSaving || masterOff}
            label="Budget alerts"
            onValueChange={value => handleToggle('budgetAlerts', value)}
            value={settings?.budgetAlerts ?? false}
          />
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <ToggleSwitch
            description="If you haven’t logged spending in 2 days (once per day)."
            disabled={!settings || isSaving || masterOff}
            label="Inactivity nudges"
            onValueChange={value => handleToggle('inactivityNudges', value)}
            value={settings?.inactivityNudges ?? false}
          />
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <ToggleSwitch
            description="Weekly spend summary from the cloud (requires deployed backend)."
            disabled={!settings || isSaving || masterOff}
            label="Weekly reports"
            onValueChange={value => handleToggle('weeklyReports', value)}
            value={settings?.weeklyReports ?? false}
          />
        </AppCard>

        <Text style={[styles.hint, { color: theme.colors.textSoft }]}>
          Daily reminders run on-device. Budget, inactivity, and weekly summaries can also be sent via secure push when
          your backend is configured — see the Cloud Functions sample in the repo.
        </Text>

        {error ? <Text style={[styles.errorText, { color: theme.colors.danger }]}>{error}</Text> : null}
      </AnimatedScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  backButton: {
    marginRight: spacing.md,
  },
  card: {
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  divider: {
    height: 1,
  },
  errorText: {
    fontSize: 12,
    marginTop: spacing.md,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '500',
  },
  hint: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  iconButton: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  presetChip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  presetChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  presetTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  titleWrap: {
    flex: 1,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
});
