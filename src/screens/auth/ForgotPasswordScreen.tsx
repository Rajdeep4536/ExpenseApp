import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { AlertCircleIcon, CheckIcon, LoaderIcon, MailIcon } from '../../components/icons/AppIcons';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/theme';
import { sendPasswordResetEmailToAddress } from '../../services/authService';

type Props = {
  onBackToLogin: () => void;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const mapResetError = (err: unknown): string => {
  const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code?: string }).code) : '';

  switch (code) {
    case 'auth/user-not-found':
      return 'No account found for this email. Check the address or sign up.';
    case 'auth/invalid-email':
      return 'That email doesn’t look valid. Please check and try again.';
    case 'auth/missing-email':
      return 'Please enter your email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network problem. Check your connection and try again.';
    default:
      return 'Something went wrong. Please try again in a moment.';
  }
};

export function ForgotPasswordScreen({ onBackToLogin }: Props) {
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);

  const validateEmail = (): boolean => {
    const trimmed = email.trim();
    if (!trimmed) {
      setFieldError('Please enter your email.');
      return false;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setFieldError('Please enter a valid email address.');
      return false;
    }
    setFieldError(null);
    return true;
  };

  const handleReset = async () => {
    setSubmitError(null);
    if (!validateEmail()) {
      return;
    }

    try {
      setIsSending(true);
      await sendPasswordResetEmailToAddress(email.trim());
      setSent(true);
    } catch (err) {
      setSubmitError(mapResetError(err));
    } finally {
      setIsSending(false);
    }
  };

  const barStyle = theme.mode === 'dark' ? 'light-content' : 'dark-content';

  if (sent) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
        <StatusBar backgroundColor={theme.colors.background} barStyle={barStyle} />
        <View style={styles.successRoot}>
          <View style={[styles.successIconWrap, { backgroundColor: `${theme.colors.success}22` }]}>
            <CheckIcon color={theme.colors.success} size={40} />
          </View>
          <Text style={[styles.successTitle, { color: theme.colors.text }]}>Check your inbox</Text>
          <Text style={[styles.successBody, { color: theme.colors.textMuted }]}>
            Password reset link sent to your email. Follow the link to choose a new password, then return here to sign
            in.
          </Text>
          <PrimaryButton label="Back to login" onPress={onBackToLogin} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <StatusBar backgroundColor={theme.colors.background} barStyle={barStyle} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              paddingTop:
                Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + spacing.lg : spacing.xl * 2,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <TouchableOpacity hitSlop={12} onPress={onBackToLogin} style={styles.backLink}>
            <Text style={[styles.backLinkText, { color: theme.colors.primary }]}>← Back to login</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={[styles.hero, { backgroundColor: 'rgba(59, 81, 211, 0.12)' }]}>
              <MailIcon color={theme.colors.primary} size={28} />
            </View>
            <Text style={[styles.title, { color: theme.colors.text }]}>Forgot password</Text>
            <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>
              Enter the email for your account. We’ll send you a link to reset your password.
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={[styles.label, { color: theme.colors.textMuted }]}>Email</Text>
            <View
              style={[
                styles.inputRow,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: fieldError ? theme.colors.danger : theme.colors.border,
                },
              ]}>
              <MailIcon color={theme.colors.textMuted} size={18} />
              <TextInput
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSending}
                keyboardType="email-address"
                onChangeText={text => {
                  setEmail(text);
                  setFieldError(null);
                  setSubmitError(null);
                }}
                placeholder="you@example.com"
                placeholderTextColor={theme.colors.textMuted}
                style={[styles.input, { color: theme.colors.text }]}
                value={email}
              />
            </View>
            {fieldError ? (
              <Text style={[styles.inlineError, { color: theme.colors.danger }]}>{fieldError}</Text>
            ) : null}

            {submitError ? (
              <View style={[styles.errorBox, { backgroundColor: theme.colors.dangerLight }]}>
                <AlertCircleIcon color={theme.colors.danger} size={16} />
                <Text style={[styles.errorText, { color: theme.colors.danger }]}>{submitError}</Text>
              </View>
            ) : null}

            <PrimaryButton
              disabled={isSending}
              icon={isSending ? <LoaderIcon color="#FFFFFF" size={18} /> : undefined}
              label={isSending ? 'Sending...' : 'Reset password'}
              onPress={handleReset}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  backLink: {
    alignSelf: 'flex-start',
    marginBottom: spacing.lg,
  },
  backLinkText: {
    fontSize: 15,
    fontWeight: '600',
  },
  header: {
    marginBottom: spacing.xxxl,
  },
  hero: {
    alignItems: 'center',
    borderRadius: radius.lg,
    height: 64,
    justifyContent: 'center',
    marginBottom: spacing.md,
    width: 64,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
  },
  form: {
    gap: spacing.md,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: -spacing.xs,
  },
  inputRow: {
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  inlineError: {
    fontSize: 13,
    marginTop: -spacing.xs,
  },
  errorBox: {
    alignItems: 'center',
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
  },
  successRoot: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  successIconWrap: {
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: 40,
    height: 80,
    justifyContent: 'center',
    marginBottom: spacing.xl,
    width: 80,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  successBody: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: spacing.xxxl,
    textAlign: 'center',
  },
});
