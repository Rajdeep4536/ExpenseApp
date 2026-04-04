import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AnimatedScreen } from '../../components/AnimatedScreen';
import { AppCard } from '../../components/AppCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PressableScale } from '../../components/PressableScale';
import { ChevronLeftIcon } from '../../components/icons/AppIcons';
import { ToggleSwitch } from '../../components/profile/ToggleSwitch';
import { updateNotificationSettings } from '../../services/profileService';
import { useTheme } from '../../theme/ThemeContext';
import { NotificationSettings } from '../../types/profile';
import { radius, spacing } from '../../theme/theme';
import { useUserProfile } from './useUserProfile';

export function NotificationsSettingsScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { error, profile, user } = useUserProfile();
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setSettings(profile.notifications);
    }
  }, [profile]);

  const handleToggle = async (key: keyof NotificationSettings, value: boolean) => {
    if (!user || !settings) {
      return;
    }

    const previousSettings = settings;
    const nextSettings = {
      ...settings,
      [key]: value,
    };

    setSettings(nextSettings);

    try {
      setIsSaving(true);
      await updateNotificationSettings(user.uid, nextSettings);
    } catch {
      setSettings(previousSettings);
      Alert.alert('Unable to update settings', 'Please try again in a moment.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <AnimatedScreen preset="modal">
        <View style={styles.topRow}>
          <PressableScale onPress={() => navigation.goBack()} style={styles.backButton}>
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
            description="Get a gentle nudge to log daily spending."
            disabled={!settings || isSaving}
            label="Expense reminders"
            onValueChange={value => handleToggle('expenseReminders', value)}
            value={settings?.expenseReminders ?? false}
          />
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <ToggleSwitch
            description="Be notified when spending moves faster than expected."
            disabled={!settings || isSaving}
            label="Budget alerts"
            onValueChange={value => handleToggle('budgetAlerts', value)}
            value={settings?.budgetAlerts ?? false}
          />
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <ToggleSwitch
            description="Receive a short weekly summary of your spend trends."
            disabled={!settings || isSaving}
            label="Weekly reports"
            onValueChange={value => handleToggle('weeklyReports', value)}
            value={settings?.weeklyReports ?? false}
          />
        </AppCard>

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
  iconButton: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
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
