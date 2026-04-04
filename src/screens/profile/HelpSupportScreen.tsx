import React, { useMemo, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AnimatedScreen } from '../../components/AnimatedScreen';
import { AppCard } from '../../components/AppCard';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PressableScale } from '../../components/PressableScale';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  HelpCircleIcon,
  MailIcon,
} from '../../components/icons/AppIcons';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/theme';

export function HelpSupportScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const faqs = useMemo(
    () => [
      {
        answer: 'Open the expense from Home, edit the details you want, and save. Changes sync back to Firestore automatically.',
        question: 'How do I update an expense?',
      },
      {
        answer: 'Use Export Data from your profile. SpendWise prepares a CSV of your personal expenses that you can share.',
        question: 'Can I download my spending history?',
      },
      {
        answer: 'If totals look different after a restart, wait a moment for the latest Firestore sync. Cached data loads first for speed.',
        question: 'Why do totals refresh when I reopen the app?',
      },
    ],
    [],
  );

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
            <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Support</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Help & Support</Text>
          </View>
        </View>

        <AppCard style={styles.heroCard}>
          <View style={[styles.badge, { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border }]}>
            <HelpCircleIcon color={theme.colors.primary} size={18} />
          </View>
          <Text style={[styles.heroTitle, { color: theme.colors.text }]}>Frequently asked questions</Text>
          <Text style={[styles.heroText, { color: theme.colors.textMuted }]}>
            Everything here matches your current data flow and Firebase setup, so the guidance stays relevant to the app.
          </Text>
        </AppCard>

        {faqs.map((faq, index) => {
          const isExpanded = expandedIndex === index;

          return (
            <PressableScale
              key={faq.question}
              onPress={() => setExpandedIndex(isExpanded ? null : index)}
              style={styles.faqWrap}>
              <AppCard style={styles.faqCard}>
                <View style={styles.faqHeader}>
                  <Text style={[styles.faqQuestion, { color: theme.colors.text }]}>{faq.question}</Text>
                  <View style={isExpanded ? styles.expandedArrow : undefined}>
                    <ChevronRightIcon color={theme.colors.textMuted} size={18} />
                  </View>
                </View>
                {isExpanded ? (
                  <Text style={[styles.faqAnswer, { color: theme.colors.textMuted }]}>{faq.answer}</Text>
                ) : null}
              </AppCard>
            </PressableScale>
          );
        })}

        <PrimaryButton
          icon={<MailIcon color={theme.colors.surface} size={18} />}
          label="Contact Support"
          onPress={() => Linking.openURL('mailto:support@spendwise.app?subject=SpendWise%20Support')}
        />
      </AnimatedScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  backButton: {
    marginRight: spacing.md,
  },
  badge: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    marginBottom: spacing.md,
    width: 40,
  },
  expandedArrow: {
    transform: [{ rotate: '90deg' }],
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '500',
  },
  faqAnswer: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.sm,
  },
  faqCard: {
    padding: spacing.xl,
  },
  faqHeader: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  faqQuestion: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    marginRight: spacing.md,
  },
  faqWrap: {
    marginBottom: spacing.sm,
  },
  heroCard: {
    marginBottom: spacing.lg,
    padding: spacing.xl,
  },
  heroText: {
    fontSize: 13,
    lineHeight: 20,
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.sm,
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
