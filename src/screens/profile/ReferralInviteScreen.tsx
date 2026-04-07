import React, { useMemo, useState } from 'react';
import { Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AnimatedScreen } from '../../components/AnimatedScreen';
import { AppCard } from '../../components/AppCard';
import { PrimaryButton } from '../../components/PrimaryButton';
import { PressableScale } from '../../components/PressableScale';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ArrowRightIcon, ChevronLeftIcon, GiftIcon, UsersIcon } from '../../components/icons/AppIcons';
import { useFeedback } from '../../feedback/FeedbackProvider';
import { applyReferralCode, ensureReferralCode } from '../../services/profileService';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/theme';
import { useBackToProfileOnHardwareBack } from './useBackToProfileOnHardwareBack';
import { useUserProfile } from './useUserProfile';

export function ReferralInviteScreen() {
  const navigation = useNavigation<any>();
  useBackToProfileOnHardwareBack();
  const { theme } = useTheme();
  const { showError, showInfo, showSuccess } = useFeedback();
  const { profile } = useUserProfile();
  const PLAYSTORE_URL =
    'https://play.google.com/store/apps/details?id=com.hisabwise.app';
  const [claimCode, setClaimCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const referralCode = useMemo(() => profile?.referralCode?.toUpperCase() ?? '', [profile?.referralCode]);
  const inviteCount = profile?.inviteCount ?? 0;
  const rewards = profile?.referralRewards ?? 0;
  const nextMilestone = inviteCount < 3 ? 3 : inviteCount < 5 ? 5 : inviteCount < 10 ? 10 : null;

  const onShareApp = async () => {
    try {
      const code = referralCode || (profile?.userId ? await ensureReferralCode(profile.userId) : '');
      await Share.share({
        title: 'HisabWise - Refer & Earn',
        message: [
          'Yo, this app is lowkey fire for tracking spends.',
          'Use my code while joining and let us both level up money habits.',
          code ? `Referral code: ${code}` : '',
          '',
          `Install HisabWise here: ${PLAYSTORE_URL}`,
        ]
          .filter(Boolean)
          .join('\n'),
      });
      showSuccess('Share sheet opened.');
    } catch {
      showError('Unable to share app right now.');
    }
  };

  const onClaim = async () => {
    if (!profile?.userId) return;
    if (!claimCode.trim()) {
      showInfo('Enter a referral code first.');
      return;
    }
    try {
      setSubmitting(true);
      await applyReferralCode(profile.userId, claimCode);
      setClaimCode('');
      showSuccess('Referral code applied successfully.');
    } catch (e) {
      const code = e instanceof Error ? e.message : '';
      if (code === 'ALREADY_CLAIMED') showInfo('You already claimed a referral code.');
      else if (code === 'SELF_REFERRAL') showInfo('You cannot use your own code.');
      else if (code === 'CODE_NOT_FOUND' || code === 'INVALID_CODE') showError('Invalid referral code.');
      else showError('Could not apply code.');
    } finally {
      setSubmitting(false);
    }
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
            <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Growth</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Refer & Earn</Text>
          </View>
        </View>

        <AppCard style={styles.card}>
          <View style={styles.row}>
            <UsersIcon color={theme.colors.primary} size={18} />
            <Text style={[styles.cardTitle, { color: theme.colors.text }]}>Your referral progress</Text>
          </View>
          <Text style={[styles.metricText, { color: theme.colors.textMuted }]}>
            Successful invites: <Text style={{ color: theme.colors.text, fontWeight: '700' }}>{inviteCount}</Text>
          </Text>
          <Text style={[styles.metricText, { color: theme.colors.textMuted }]}>
            Rewards earned: <Text style={{ color: theme.colors.text, fontWeight: '700' }}>Rs {rewards}</Text>
          </Text>
          <Text style={[styles.codeLabel, { color: theme.colors.primary }]}>
            Code: {referralCode || 'Tap share once to generate your code.'}
          </Text>
          {nextMilestone ? (
            <Text style={[styles.milestoneText, { color: theme.colors.textMuted }]}>
              Next milestone: {nextMilestone} invites
            </Text>
          ) : null}
        </AppCard>

        <PrimaryButton
          icon={<ArrowRightIcon color="#FFFFFF" size={18} />}
          label={referralCode ? 'Share App + Code' : 'Generate Code & Share'}
          labelColor="#FFFFFF"
          onPress={onShareApp}
        />

        <AppCard style={styles.claimCard}>
          <View style={styles.row}>
            <GiftIcon color={theme.colors.primary} size={18} />
            <Text style={[styles.cardTitle, { color: theme.colors.text }]}>Claim a referral code</Text>
          </View>
          <TextInput
            value={claimCode}
            onChangeText={setClaimCode}
            autoCapitalize="characters"
            placeholder="Enter code"
            placeholderTextColor={theme.colors.textMuted}
            style={[
              styles.input,
              {
                borderColor: theme.colors.border,
                color: theme.colors.text,
                backgroundColor: theme.colors.surfaceAlt,
              },
            ]}
          />
          <PrimaryButton
            disabled={submitting}
            label={submitting ? 'Applying...' : 'Apply Code'}
            labelColor="#FFFFFF"
            onPress={onClaim}
          />
        </AppCard>
      </AnimatedScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  backButton: { marginRight: spacing.md },
  iconButton: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  topRow: { alignItems: 'center', flexDirection: 'row', marginBottom: spacing.lg },
  titleWrap: { flex: 1 },
  eyebrow: { fontSize: 12, fontWeight: '500' },
  title: { fontSize: 24, fontWeight: '700', marginTop: spacing.xs },
  card: { marginBottom: spacing.md, padding: spacing.lg },
  claimCard: { marginTop: spacing.md, padding: spacing.lg },
  row: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  metricText: { fontSize: 13, lineHeight: 20 },
  codeLabel: { fontSize: 13, lineHeight: 20, marginTop: spacing.sm },
  milestoneText: { fontSize: 12, marginTop: spacing.xs },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: spacing.md,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
