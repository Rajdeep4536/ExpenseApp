import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AnimatedScreen } from '../../components/AnimatedScreen';
import { AppCard } from '../../components/AppCard';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PressableScale } from '../../components/PressableScale';
import { CameraIcon, CheckIcon, ChevronLeftIcon } from '../../components/icons/AppIcons';
import { ProfileHeader } from '../../components/profile/ProfileHeader';
import { ProfileTextField } from '../../components/profile/ProfileTextField';
import { updateUserProfile } from '../../services/profileService';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/theme';
import { useUserProfile } from './useUserProfile';

export function ProfileInformationScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { error, loading, profile, user } = useUserProfile();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!profile) {
      return;
    }

    setName(profile.name);
    setEmail(profile.email);
    setPhone(profile.phone);
  }, [profile]);

  const isDirty = useMemo(
    () =>
      name.trim() !== (profile?.name ?? '') ||
      email.trim() !== (profile?.email ?? '') ||
      phone.trim() !== (profile?.phone ?? ''),
    [email, name, phone, profile?.email, profile?.name, profile?.phone],
  );

  const handleSave = async () => {
    if (!user) {
      return;
    }

    try {
      setIsSaving(true);
      await updateUserProfile(user, {
        email,
        name,
        phone,
      });
      Alert.alert('Profile updated', 'Your changes have been saved successfully.');
      navigation.goBack();
    } catch (saveError: any) {
      const message =
        saveError?.code === 'auth/requires-recent-login'
          ? 'For security, please log in again before updating your email address.'
          : saveError?.message ?? 'Your profile could not be updated right now.';
      Alert.alert('Unable to save', message);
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
            <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Profile</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Personal Information</Text>
          </View>
        </View>

        <AppCard style={styles.heroCard}>
          <ProfileHeader
            caption={loading ? 'Loading profile...' : 'Account details'}
            email={profile?.email ?? user?.email ?? 'No email available'}
            name={profile?.name ?? 'SpendWise User'}
          />
          <PressableScale
            onPress={() =>
              Alert.alert(
                'Profile image',
                'Image upload is ready for future storage integration. Your initials stay in sync for now.',
              )
            }
            style={styles.avatarButton}>
            <View style={[styles.avatarAction, { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border }]}>
              <CameraIcon color={theme.colors.text} size={16} />
              <Text style={[styles.avatarActionText, { color: theme.colors.text }]}>Profile image</Text>
            </View>
          </PressableScale>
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
            editable={!loading}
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
          icon={<CheckIcon color={theme.colors.surface} size={18} />}
          label={isSaving ? 'Saving...' : 'Save Changes'}
          onPress={handleSave}
        />
      </AnimatedScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  avatarAction: {
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  avatarActionText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
  avatarButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.lg,
  },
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
