import React, { useCallback, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AnimatedScreen } from '../../components/AnimatedScreen';
import { useBackToProfileOnHardwareBack } from './useBackToProfileOnHardwareBack';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PressableScale } from '../../components/PressableScale';
import {
  AlertCircleIcon,
  BriefcaseIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DollarIcon,
  HelpCircleIcon,
  LockIcon,
  MailIcon,
  ShieldIcon,
  TrashIcon,
} from '../../components/icons/AppIcons';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/theme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SUPPORT_EMAIL = 'hisabwiseapp@gmail.com';
const PRIVACY_POLICY_URL = 'https://sites.google.com/view/hisabwise/home';

type FaqItem = {
  question: string;
  answer: string;
  Icon: React.ComponentType<{ size?: number; color?: string }>;
};

const FAQ_DATA: FaqItem[] = [
  {
    Icon: LockIcon,
    question: 'Where is my data stored?',
    answer:
      "Your data lives securely on Google Firebase — one of the most trusted cloud platforms on the planet. Everything is encrypted in transit and at rest. Relax, we're not running away with your receipts 😄",
  },
  {
    Icon: BriefcaseIcon,
    question: 'Will my data be lost if I uninstall the app?',
    answer:
      "Nope! Your data is in the cloud, not on your device. Uninstall, reinstall, switch phones — just log back in with the same account and everything will be right where you left it. No stress.",
  },
  {
    Icon: DollarIcon,
    question: 'How does HisabWise calculate my spending?',
    answer:
      "Every transaction you add is tagged as either an Expense or Income. HisabWise totals all expenses for the current month to show your spend, and subtracts that from your income for your net balance. No magic — just honest math.",
  },
  {
    Icon: AlertCircleIcon,
    question: 'Why is my data not showing sometimes?',
    answer:
      "HisabWise syncs live from the cloud. If numbers seem off right after opening, the sync is still catching up — usually a second or two. Weak internet can slow things down, but nothing gets lost.",
  },
  {
    Icon: TrashIcon,
    question: 'Can I delete my data?',
    answer:
      "Absolutely — your data, your call. Delete individual transactions by tapping on them and pressing Delete. To remove everything, go to Profile → Privacy → Delete Account. That permanently removes your account and all associated data.",
  },
  {
    Icon: DollarIcon,
    question: 'Is HisabWise free?',
    answer:
      "Yes, completely free — no hidden fees, no premium paywall, no ads. We built this because budgeting tools shouldn't cost money. Use it as much as you like.",
  },
  {
    Icon: ShieldIcon,
    question: 'Why should I trust this app?',
    answer:
      "Fair question. HisabWise never sells your data, never shares it with third parties, and never uses it for ads. Your financial data is yours alone. We use Firebase's industry-standard security so even we can't see your individual entries.",
  },
];

// ─── Accordion item ───────────────────────────────────────────────────────────

type AccordionItemProps = {
  index: number;
  isExpanded: boolean;
  item: FaqItem;
  onToggle: (index: number) => void;
};

function AccordionItem({ index, isExpanded, item, onToggle }: AccordionItemProps) {
  const { theme } = useTheme();

  // Chevron rotation
  const rotateAnim = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;
  // Answer fade
  const fadeAnim = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;

  const handleToggle = useCallback(() => {
    const toValue = isExpanded ? 0 : 1;
    Animated.parallel([
      Animated.spring(rotateAnim, {
        toValue,
        damping: 14,
        stiffness: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue,
        duration: 180,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
    onToggle(index);
  }, [isExpanded, rotateAnim, fadeAnim, onToggle, index]);

  const chevronRotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '90deg'],
  });

  const BadgeIcon = item.Icon;

  return (
    <Pressable
      onPress={handleToggle}
      style={({ pressed }) => [
        styles.faqItem,
        {
          backgroundColor: theme.colors.surface,
          borderColor: isExpanded
            ? theme.colors.primary + '55'
            : theme.colors.border,
          borderWidth: isExpanded ? 1.5 : 1,
          opacity: pressed ? 0.93 : 1,
        },
      ]}>
      {/* Accent bar (left edge when expanded) */}
      {isExpanded ? (
        <View
          style={[styles.accentBar, { backgroundColor: theme.colors.primary }]}
        />
      ) : null}

      {/* Question row */}
      <View style={styles.faqHeader}>
        <View
          style={[
            styles.iconBadge,
            {
              backgroundColor: isExpanded
                ? theme.colors.primaryLight
                : theme.colors.surfaceAlt,
            },
          ]}>
          <BadgeIcon
            color={isExpanded ? theme.colors.primary : theme.colors.textMuted}
            size={18}
          />
        </View>

        <Text
          style={[
            styles.faqQuestion,
            {
              color: isExpanded
                ? theme.colors.primary
                : theme.colors.text,
            },
          ]}>
          {item.question}
        </Text>

        <Animated.View style={{ transform: [{ rotate: chevronRotate }] }}>
          <ChevronRightIcon
            color={isExpanded ? theme.colors.primary : theme.colors.textMuted}
            size={16}
          />
        </Animated.View>
      </View>

      {/* Answer — only rendered when expanded, fades in */}
      {isExpanded ? (
        <Animated.View style={{ opacity: fadeAnim }}>
          <View
            style={[
              styles.answerDivider,
              { backgroundColor: theme.colors.border },
            ]}
          />
          <Text style={[styles.faqAnswer, { color: theme.colors.textMuted }]}>
            {item.answer}
          </Text>
        </Animated.View>
      ) : null}
    </Pressable>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export function HelpSupportScreen() {
  const navigation = useNavigation<any>();
  useBackToProfileOnHardwareBack();
  const { theme } = useTheme();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const handleToggle = useCallback((index: number) => {
    setExpandedIndex(prev => (prev === index ? null : index));
  }, []);

  const openEmail = useCallback(() => {
    Linking.openURL(
      `mailto:${SUPPORT_EMAIL}?subject=HisabWise%20Support%20Request`,
    ).catch(() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`));
  }, []);

  const openPrivacyPolicy = useCallback(() => {
    Linking.openURL(PRIVACY_POLICY_URL).catch(() => {});
  }, []);

  return (
    <ScreenContainer>
      <AnimatedScreen preset="modal">

        {/* ── Back + Title ─────────────────────────────────────────────── */}
        <View style={styles.topRow}>
          <PressableScale
            onPress={() => navigation.navigate('Profile')}
            scaleTo={0.94}
            style={styles.backButton}>
            <View
              style={[
                styles.iconButton,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}>
              <ChevronLeftIcon color={theme.colors.text} size={18} />
            </View>
          </PressableScale>
          <View style={styles.titleWrap}>
            <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>
              Support
            </Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Help & Support
            </Text>
          </View>
        </View>

        {/* ── Hero card ────────────────────────────────────────────────── */}
        <View
          style={[styles.heroCard, { backgroundColor: theme.colors.primary }]}>
          <View style={styles.heroOrb1} />
          <View style={styles.heroOrb2} />
          <View style={styles.heroContent}>
            <View style={styles.heroBadge}>
              <HelpCircleIcon color={theme.colors.primary} size={20} />
            </View>
            <Text style={styles.heroTitle}>
              Got questions? We got answers ✌️
            </Text>
            <Text style={styles.heroSubtitle}>
              Everything you need to know about HisabWise — straight up, no jargon.
            </Text>
          </View>
        </View>

        {/* ── FAQ section ──────────────────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>
            FAQ
          </Text>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Frequently Asked Questions
          </Text>
        </View>

        <View style={styles.faqList}>
          {FAQ_DATA.map((item, index) => (
            <AccordionItem
              key={item.question}
              index={index}
              isExpanded={expandedIndex === index}
              item={item}
              onToggle={handleToggle}
            />
          ))}
        </View>

        {/* ── Privacy & Data ───────────────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>
            LEGAL
          </Text>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Privacy & Data
          </Text>
        </View>

        <PressableScale onPress={openPrivacyPolicy} scaleTo={0.97}>
          <View
            style={[
              styles.privacyCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}>
            <View
              style={[
                styles.privacyIconWrap,
                { backgroundColor: theme.colors.primaryLight },
              ]}>
              <ShieldIcon color={theme.colors.primary} size={20} />
            </View>
            <View style={styles.privacyTextBlock}>
              <Text style={[styles.privacyTitle, { color: theme.colors.text }]}>
                View Privacy Policy
              </Text>
              <Text
                style={[styles.privacyHint, { color: theme.colors.textMuted }]}>
                How we collect, use & protect your data
              </Text>
            </View>
            <ChevronRightIcon color={theme.colors.textMuted} size={16} />
          </View>
        </PressableScale>

        {/* ── Contact support ──────────────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>
            CONTACT
          </Text>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Need more help?
          </Text>
        </View>

        <View
          style={[
            styles.contactCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}>
          <Text style={[styles.contactBody, { color: theme.colors.textMuted }]}>
            Still can't find what you're looking for? Shoot us an email and we'll get back to you as soon as we can 🙌
          </Text>

          <PressableScale onPress={openEmail} scaleTo={0.97}>
            <View
              style={[
                styles.contactButton,
                { backgroundColor: theme.colors.primary },
              ]}>
              <MailIcon color="#FFFFFF" size={18} />
              <Text style={styles.contactButtonText}>Contact Support</Text>
            </View>
          </PressableScale>

          <Text style={[styles.contactEmail, { color: theme.colors.textMuted }]}>
            {SUPPORT_EMAIL}
          </Text>
        </View>

        {/* ── Footer ───────────────────────────────────────────────────── */}
        <Text style={[styles.footer, { color: theme.colors.textMuted }]}>
          HisabWise — built with ❤️ to help you spend smarter.
        </Text>

      </AnimatedScreen>
    </ScreenContainer>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // ── Navigation header
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  backButton: {
    marginRight: spacing.md,
  },
  iconButton: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  titleWrap: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: spacing.xs,
  },

  // ── Hero card
  heroCard: {
    borderRadius: radius.lg,
    marginBottom: spacing.xxl,
    overflow: 'hidden',
    padding: spacing.xl,
    position: 'relative',
  },
  heroOrb1: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 80,
    height: 160,
    position: 'absolute',
    right: -40,
    top: -40,
    width: 160,
  },
  heroOrb2: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 60,
    bottom: -30,
    height: 120,
    left: -20,
    position: 'absolute',
    width: 120,
  },
  heroContent: {
    position: 'relative',
    zIndex: 1,
  },
  heroBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: radius.md,
    height: 40,
    justifyContent: 'center',
    marginBottom: spacing.md,
    width: 40,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 26,
    marginBottom: spacing.sm,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.80)',
    fontSize: 13,
    lineHeight: 20,
  },

  // ── Section headers
  sectionHeader: {
    marginBottom: spacing.md,
    marginTop: spacing.xxl,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: spacing.xs,
  },

  // ── FAQ accordion
  faqList: {
    gap: spacing.sm,
  },
  faqItem: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    position: 'relative',
  },
  accentBar: {
    borderRadius: 2,
    bottom: spacing.lg,
    left: 0,
    position: 'absolute',
    top: spacing.lg,
    width: 3,
  },
  faqHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  iconBadge: {
    alignItems: 'center',
    borderRadius: radius.sm,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  answerDivider: {
    height: 1,
    marginBottom: spacing.md,
    marginTop: spacing.md,
  },
  faqAnswer: {
    fontSize: 13,
    lineHeight: 21,
  },

  // ── Privacy card
  privacyCard: {
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
  },
  privacyIconWrap: {
    alignItems: 'center',
    borderRadius: radius.md,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  privacyTextBlock: {
    flex: 1,
  },
  privacyTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  privacyHint: {
    fontSize: 12,
    marginTop: 2,
  },

  // ── Contact card
  contactCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.xl,
  },
  contactBody: {
    fontSize: 13,
    lineHeight: 21,
    marginBottom: spacing.lg,
  },
  contactButton: {
    alignItems: 'center',
    borderRadius: radius.lg,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.lg,
  },
  contactButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  contactEmail: {
    fontSize: 12,
    marginTop: spacing.md,
    textAlign: 'center',
  },

  // ── Footer
  footer: {
    fontSize: 12,
    marginBottom: spacing.xl,
    marginTop: spacing.xxl,
    textAlign: 'center',
  },
});
