import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AnimatedScreen } from '../../components/AnimatedScreen';
import { useBackToProfileOnHardwareBack } from './useBackToProfileOnHardwareBack';
import { AppCard } from '../../components/AppCard';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PressableScale } from '../../components/PressableScale';
import { CheckIcon, ChevronLeftIcon } from '../../components/icons/AppIcons';
import { ProfileHeader } from '../../components/profile/ProfileHeader';
import { ProfileTextField } from '../../components/profile/ProfileTextField';
import { updateUserProfile } from '../../services/profileService';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/theme';
import { useUserProfile } from './useUserProfile';
import { useFeedback } from '../../feedback/FeedbackProvider';
import { useNetworkGuard } from '../../hooks/useNetworkGuard';

export function ProfileInformationScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { showError, showSuccess } = useFeedback();
  const { requireNetwork } = useNetworkGuard();
  useBackToProfileOnHardwareBack();
  const { error, loading, profile, user } = useUserProfile();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setEmail(profile.email);
      setPhone(profile.phone);
      return;
    }

    if (user) {
      setName(user.displayName || '');
      setEmail(user.email || '');
      setPhone(user.phoneNumber || '');
    }
  }, [profile, user]);

  const isDirty = useMemo(
    () => {
      const currentName = profile?.name ?? (user?.displayName ?? '');
      const currentEmail = profile?.email ?? (user?.email ?? '');
      const currentPhone = profile?.phone ?? (user?.phoneNumber ?? '');

      return name.trim() !== currentName ||
        email.trim() !== currentEmail ||
        phone.trim() !== currentPhone;
    },
    [email, name, phone, profile, user],
  );

  const handleSave = async () => {
    if (!user) {
      return;
    }
    if (!requireNetwork()) return;

    // Validation
    if (!name.trim()) {
      showError('Name is required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      showError('Please enter a valid email address.');
      return;
    }

    try {
      setIsSaving(true);
      await updateUserProfile(user, {
        email: email.trim(),
        name: name.trim(),
        phone: phone.trim(),
      });
      showSuccess('Profile updated successfully.');
      navigation.navigate('Profile');
    } catch (saveError: any) {
      console.error('Error saving profile:', saveError);
      const message =
        saveError?.code === 'auth/requires-recent-login'
          ? 'For security, please log in again before updating your email address.'
          : saveError?.message ?? 'Your profile could not be updated right now.';
      showError(message);
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return null;
  }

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
            <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Profile</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Personal Information</Text>
          </View>
        </View>

        <AppCard style={styles.heroCard}>
          <ProfileHeader
            caption={loading ? 'Loading profile...' : 'Account details'}
            email={profile?.email ?? user?.email ?? 'No email available'}
            name={profile?.name ?? 'HisabWise User'}
          />
        </AppCard>

        <AppCard style={styles.formCard}>
          <ProfileTextField
            autoCapitalize="words"
            editable={!loading}
            label="Name"
            onChangeText={setName}
            placeholder="Your name"
            value={name}
          />
          <ProfileTextField
            autoCapitalize="none"
            editable={false}
            keyboardType="email-address"
            label="Email"
            onChangeText={setEmail}
            placeholder="name@example.com"
            value={email}
          />
          <ProfileTextField
            editable={!loading}
            keyboardType="phone-pad"
            label="Phone"
            onChangeText={setPhone}
            placeholder="Optional phone number"
            value={phone}
          />
          {error ? <Text style={[styles.errorText, { color: theme.colors.danger }]}>{error}</Text> : null}
        </AppCard>

        <PrimaryButton
          disabled={!isDirty || isSaving || !name.trim() || !email.trim()}
          icon={isSaving ? <ActivityIndicator size="small" color={theme.colors.surface} /> : <CheckIcon color={theme.colors.surface} size={18} />}
          label={isSaving ? 'Saving...' : 'Save Changes'}
          onPress={handleSave}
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
  errorText: {
    fontSize: 12,
    marginTop: spacing.xs,
  },
  formCard: {
    marginBottom: spacing.xl,
    marginTop: spacing.lg,
    padding: spacing.xl,
  },
  heroCard: {
    padding: spacing.xl,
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
