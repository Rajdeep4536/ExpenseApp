import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AnimatedScreen } from '../../components/AnimatedScreen';
import { useBackToProfileOnHardwareBack } from './useBackToProfileOnHardwareBack';
import { AppCard } from '../../components/AppCard';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PressableScale } from '../../components/PressableScale';
import { ChevronLeftIcon, LockIcon, TrashIcon } from '../../components/icons/AppIcons';
import { SettingsItem } from '../../components/profile/SettingsItem';
import {
  deleteCurrentUserAccount,
  sendPasswordResetForCurrentUser,
} from '../../services/profileService';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/theme';
import { useUserProfile } from './useUserProfile';

export function PrivacyScreen() {
  const navigation = useNavigation<any>();
  useBackToProfileOnHardwareBack();
  const { theme } = useTheme();
  const { profile, user } = useUserProfile();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);

  const handleChangePassword = async () => {
    if (!profile?.email) {
      Alert.alert('Email unavailable', 'Please add an email address to this account first.');
      return;
    }

    try {
      setIsSendingReset(true);
      await sendPasswordResetForCurrentUser(profile.email);
      Alert.alert('Reset email sent', 'Check your inbox for a secure password reset link.');
    } catch {
      Alert.alert('Unable to send reset email', 'Please try again in a moment.');
    } finally {
      setIsSendingReset(false);
    }
  };

  const confirmDeleteAccount = () => {
    if (!user) {
      return;
    }

    Alert.alert(
      'Delete account',
      'This permanently removes your SpendWise account. You may need to log in again if your session is old.',
      [
        { style: 'cancel', text: 'Cancel' },
        {
          style: 'destructive',
          text: 'Delete',
          onPress: async () => {
            try {
              setIsDeleting(true);
              await deleteCurrentUserAccount(user);
            } catch (error: any) {
              const message =
                error?.code === 'auth/requires-recent-login'
                  ? 'Please log in again before deleting your account.'
                  : 'Your account could not be deleted right now.';
              Alert.alert('Delete failed', message);
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ],
    );
  };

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
            <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Security</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Privacy</Text>
          </View>
        </View>

        <AppCard style={styles.infoCard}>
          <Text style={[styles.infoTitle, { color: theme.colors.text }]}>Keep your account secure</Text>
          <Text style={[styles.infoText, { color: theme.colors.textMuted }]}>
            Password updates use secure authentication, and destructive actions always require confirmation.
          </Text>
        </AppCard>

        <SettingsItem
          description={isSendingReset ? 'Sending reset email...' : 'Send a secure password reset link to your email'}
          Icon={LockIcon}
          label="Change password"
          onPress={handleChangePassword}
        />
        <SettingsItem
          description={isDeleting ? 'Deleting your account...' : 'Remove your SpendWise account permanently'}
          Icon={TrashIcon}
          label="Delete account"
          onPress={confirmDeleteAccount}
          tone="danger"
        />

        <PrimaryButton
          disabled={isDeleting}
          label={isDeleting ? 'Deleting account...' : 'Delete Account'}
          onPress={confirmDeleteAccount}
        />
      </AnimatedScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  backButton: {
    marginRight: spacing.md,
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
  infoCard: {
    marginBottom: spacing.xl,
    padding: spacing.xl,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.sm,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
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
