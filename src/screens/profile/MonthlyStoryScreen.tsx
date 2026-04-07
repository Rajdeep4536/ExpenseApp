import React, { useMemo } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AnimatedScreen } from '../../components/AnimatedScreen';
import { AppCard } from '../../components/AppCard';
import { PrimaryButton } from '../../components/PrimaryButton';
import { PressableScale } from '../../components/PressableScale';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ChevronLeftIcon, FileTextIcon } from '../../components/icons/AppIcons';
import { useFeedback } from '../../feedback/FeedbackProvider';
import { useExpenseStore } from '../../store/expenseStore';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/theme';
import { formatCurrency } from '../../utils/currency';
import { buildMonthlyStoryData, buildMonthlyStoryShareText } from '../../utils/monthlyStory';
import { useBackToProfileOnHardwareBack } from './useBackToProfileOnHardwareBack';
import { useUserProfile } from './useUserProfile';

export function MonthlyStoryScreen() {
  const navigation = useNavigation<any>();
  useBackToProfileOnHardwareBack();
  const { theme } = useTheme();
  const { showError, showSuccess } = useFeedback();
  const { profile } = useUserProfile();
  const transactions = useExpenseStore(store => store.expenses);
  const data = useMemo(() => buildMonthlyStoryData(transactions), [transactions]);

  const onShare = async () => {
    try {
      await Share.share({
        title: `Money Story - ${data.monthLabel}`,
        message: buildMonthlyStoryShareText(profile?.name ?? '', data),
      });
      showSuccess('Money story ready to share.');
    } catch {
      showError('Could not open share sheet.');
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
            <Text style={[styles.title, { color: theme.colors.text }]}>Monthly Money Story</Text>
          </View>
        </View>

        <AppCard style={styles.heroCard}>
          <Text style={[styles.heroMonth, { color: theme.colors.primary }]}>{data.monthLabel}</Text>
          <Text style={[styles.heroHeadline, { color: theme.colors.text }]}>
            {data.net >= 0 ? 'You stayed cash-positive this month' : 'Your spend is above income this month'}
          </Text>
          <Text style={[styles.heroHint, { color: theme.colors.textMuted }]}>
            {data.txCount} transactions logged. Save rate: {data.saveRate}%.
          </Text>
        </AppCard>

        <View style={styles.grid}>
          <AppCard style={styles.metricCard}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>Income</Text>
            <Text style={[styles.metricValue, { color: theme.colors.success }]}>{formatCurrency(data.totalIncome)}</Text>
          </AppCard>
          <AppCard style={styles.metricCard}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>Expense</Text>
            <Text style={[styles.metricValue, { color: theme.colors.danger }]}>{formatCurrency(data.totalExpense)}</Text>
          </AppCard>
        </View>

        <AppCard style={styles.storyCard}>
          <Text style={[styles.storyTitle, { color: theme.colors.text }]}>Story highlight</Text>
          <Text style={[styles.storyText, { color: theme.colors.textMuted }]}>
            Biggest expense theme was <Text style={{ color: theme.colors.text, fontWeight: '700' }}>{data.topCategory}</Text>{' '}
            ({formatCurrency(data.topCategoryAmount)}). Net result: <Text style={{ color: theme.colors.text, fontWeight: '700' }}>{formatCurrency(data.net)}</Text>.
          </Text>
        </AppCard>

        <PrimaryButton
          icon={<FileTextIcon color={theme.colors.surface} size={18} />}
          label="Share Money Story"
          onPress={onShare}
        />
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
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  titleWrap: { flex: 1 },
  eyebrow: { fontSize: 12, fontWeight: '500' },
  title: { fontSize: 24, fontWeight: '700', marginTop: spacing.xs },
  heroCard: { marginBottom: spacing.md, padding: spacing.xl },
  heroMonth: { fontSize: 12, fontWeight: '800', marginBottom: spacing.xs, textTransform: 'uppercase' },
  heroHeadline: { fontSize: 18, fontWeight: '800' },
  heroHint: { fontSize: 13, lineHeight: 20, marginTop: spacing.sm },
  grid: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  metricCard: { flex: 1, padding: spacing.md },
  metricLabel: { fontSize: 12, fontWeight: '600' },
  metricValue: { fontSize: 17, fontWeight: '800', marginTop: spacing.xs },
  storyCard: { marginBottom: spacing.lg, padding: spacing.lg },
  storyTitle: { fontSize: 14, fontWeight: '700', marginBottom: spacing.xs },
  storyText: { fontSize: 13, lineHeight: 20 },
});
