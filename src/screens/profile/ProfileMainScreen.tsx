import React, { useMemo } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AnimatedScreen } from '../../components/AnimatedScreen';
import { AppCard } from '../../components/AppCard';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ProfileHeader } from '../../components/profile/ProfileHeader';
import { SettingsItem } from '../../components/profile/SettingsItem';
import { StatsCard } from '../../components/profile/StatsCard';
import { ThemeToggle } from '../../components/ThemeToggle';
import {
  BellIcon,
  DownloadIcon,
  HelpCircleIcon,
  LogOutIcon,
  PenIcon,
  ShieldIcon,
} from '../../components/icons/AppIcons';
import { useAuth } from '../../context/AuthContext';
import { useExpenseStore } from '../../store/expenseStore';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/theme';
import { formatCurrency } from '../../utils/currency';
import { getTopCategoryLabel } from '../../utils/profile';
import { useUserProfile } from './useUserProfile';

export function ProfileMainScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { logout } = useAuth();
  const { error, loading, profile, user } = useUserProfile();
  const currentMonthExpenses = useExpenseStore(store => store.currentMonthExpenses);
  const totalExpensesCount = useExpenseStore(store =>
    store.expenses.filter(t => t.type === 'expense').length,
  );
  const topCategory = useExpenseStore(store => store.categoryBreakdown[0]?.name ?? '');

  const stats = useMemo(
    () => [
      {
        helper: 'Current calendar month',
        label: 'Spent this month',
        value: formatCurrency(currentMonthExpenses),
      },
      {
        helper: totalExpensesCount === 1 ? 'Expense recorded' : 'Expenses recorded',
        label: 'Total expenses',
        value: `${totalExpensesCount}`,
      },
      {
        helper: 'Highest category by spend',
        label: 'Top category',
        value: getTopCategoryLabel(topCategory),
      },
    ],
    [currentMonthExpenses, topCategory, totalExpensesCount],
  );

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to sign out of SpendWise?', [
      { style: 'cancel', text: 'Cancel' },
      {
        style: 'destructive',
        text: 'Log out',
        onPress: async () => {
          try {
            await logout();
          } catch {
            Alert.alert('Unable to log out', 'Please try again in a moment.');
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <AnimatedScreen>
        <View style={styles.header}>
          <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Account</Text>
          <Text style={[styles.title, { color: theme.colors.text }]}>Profile</Text>
        </View>

        <AppCard style={styles.profileCard}>
          <ProfileHeader
            caption={loading ? 'Loading profile...' : 'Personal account'}
            email={profile?.email ?? user?.email ?? 'No email available'}
            name={profile?.name ?? 'SpendWise User'}
          />
          {error ? <Text style={[styles.helperText, { color: theme.colors.danger }]}>{error}</Text> : null}
        </AppCard>

        <View style={styles.statsRow}>
          {stats.map(stat => (
            <StatsCard key={stat.label} helper={stat.helper} label={stat.label} value={stat.value} />
          ))}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Settings</Text>
          <Text style={[styles.quickAccessLabel, { color: theme.colors.textMuted }]}>Quick access</Text>
          <ThemeToggle />
          <View style={styles.settingsGap}>
            <SettingsItem
              description="Update your personal details and avatar"
              Icon={PenIcon}
              label="Profile Information"
              onPress={() => navigation.navigate('ProfileInformation')}
            />
            <SettingsItem
              description="Manage reminders and weekly reports"
              Icon={BellIcon}
              label="Notifications"
              onPress={() => navigation.navigate('ProfileNotifications')}
            />
            <SettingsItem
              description="Password and account safety controls"
              Icon={ShieldIcon}
              label="Privacy"
              onPress={() => navigation.navigate('ProfilePrivacy')}
            />
            <SettingsItem
              description="Export your expense history as CSV"
              Icon={DownloadIcon}
              label="Export Data"
              onPress={() => navigation.navigate('ProfileExport')}
            />
            <SettingsItem
              description="Read FAQs and contact support"
              Icon={HelpCircleIcon}
              label="Help & Support"
              onPress={() => navigation.navigate('ProfileHelp')}
            />
          </View>
        </View>

        <View style={styles.footer}>
          <PrimaryButton
            icon={<LogOutIcon color={theme.colors.surface} size={18} />}
            label="Log Out"
            onPress={handleLogout}
          />
        </View>
      </AnimatedScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    marginTop: spacing.lg,
  },
  header: {
    marginBottom: spacing.lg,
  },
  helperText: {
    fontSize: 12,
    marginTop: spacing.xs,
  },
  profileCard: {
    padding: spacing.xl,
  },
  section: {
    marginTop: spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  quickAccessLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
  },
  settingsGap: {
    marginTop: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
});
