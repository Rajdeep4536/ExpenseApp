import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AnimatedScreen } from '../../components/AnimatedScreen';
import { AppCard } from '../../components/AppCard';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ProfileHeader } from '../../components/profile/ProfileHeader';
import { SettingsItem } from '../../components/profile/SettingsItem';
import { StatsCard } from '../../components/profile/StatsCard';
import { ThemeToggle } from '../../components/ThemeToggle';
import { AlertDialog } from '../../components/AlertDialog';
import {
  BellIcon,
  DownloadIcon,
  GiftIcon,
  HelpCircleIcon,
  LogOutIcon,
  PenIcon,
  ShieldIcon,
  FileTextIcon,
} from '../../components/icons/AppIcons';
import { useAuth } from '../../context/AuthContext';
import { useExpenseStore } from '../../store/expenseStore';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/theme';
import { formatCurrency } from '../../utils/currency';
import { getTopCategoryLabel } from '../../utils/profile';
import { useUserProfile } from './useUserProfile';
import { useFeedback } from '../../feedback/FeedbackProvider';

export function ProfileMainScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { showError } = useFeedback();
  const { logout } = useAuth();
  const { error, loading, profile, user } = useUserProfile();
  const currentMonthExpenses = useExpenseStore(store => store.currentMonthExpenses);
  const totalExpensesCount = useExpenseStore(store =>
    store.expenses.filter(t => t.type === 'expense').length,
  );
  const topCategory = useExpenseStore(store => store.categoryBreakdown[0]?.name ?? '');
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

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
  const badgeLabels = useMemo(() => {
    const raw = profile?.badges ?? [];
    return raw.map(code => {
      if (code === 'goal_challenge_completed') return 'Challenge Winner';
      if (code === 'growth_referrer') return 'Growth Ambassador';
      if (code === 'growth_referred_signup') return 'Invite Claimed';
      return code.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    });
  }, [profile?.badges]);

  const handleLogout = () => setShowLogoutDialog(true);
  const handleConfirmLogout = async () => {
    try {
      await logout();
      setShowLogoutDialog(false);
    } catch {
      showError('Unable to log out. Please try again.');
    }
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
            name={profile?.name ?? 'HisabWise User'}
          />
          {error ? <Text style={[styles.helperText, { color: theme.colors.danger }]}>{error}</Text> : null}
          {badgeLabels.length > 0 ? (
            <View style={styles.badgesWrap}>
              {badgeLabels.slice(0, 4).map(label => (
                <View key={label} style={[styles.badgeChip, { backgroundColor: theme.colors.primaryLight }]}>
                  <Text style={[styles.badgeChipText, { color: theme.colors.primary }]}>{label}</Text>
                </View>
              ))}
            </View>
          ) : null}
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
              description="See this month as a shareable money story"
              Icon={FileTextIcon}
              label="Monthly Money Story"
              onPress={() => navigation.navigate('ProfileMonthlyStory')}
            />
            <SettingsItem
              description="Share HisabWise app link with your friends"
              Icon={GiftIcon}
              label="Refer & Earn"
              onPress={() => navigation.navigate('ProfileReferrals')}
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
            icon={<LogOutIcon color="#FFFFFF" size={18} />}
            label="Log Out"
            labelColor="#FFFFFF"
            onPress={handleLogout}
          />
        </View>
        <AlertDialog
          visible={showLogoutDialog}
          title="Log out"
          message="Are you sure you want to sign out of HisabWise?"
          confirmText="Log out"
          cancelText="Cancel"
          onConfirm={handleConfirmLogout}
          onCancel={() => setShowLogoutDialog(false)}
        />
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
  badgesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  badgeChip: {
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  badgeChipText: {
    fontSize: 11,
    fontWeight: '700',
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
