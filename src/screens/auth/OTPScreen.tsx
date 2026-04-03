import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import {PrimaryButton} from '../../components/PrimaryButton';
import {colors} from '../../theme/colors';
import {spacing, radius} from '../../theme/theme';

type Props = {
  phoneNumber: string;
  onVerify: (otp: string) => void;
  onBack: () => void;
};

export function OTPScreen({phoneNumber, onVerify, onBack}: Props) {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (timer === 0) {
      setCanResend(true);
      return;
    }
    const interval = setInterval(() => {
      setTimer(t => t - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = () => {
    setError('');
    if (otp.length !== 4) {
      setError('Please enter a valid 4-digit OTP');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onVerify(otp);
    }, 1500);
  };

  const handleResend = () => {
    setOtp('');
    setTimer(60);
    setCanResend(false);
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: colors.background}}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Verify OTP</Text>
          <Text style={styles.subtitle}>
            We've sent a 4-digit code to{'\n'}
            <Text style={styles.phone}>{phoneNumber}</Text>
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Enter OTP</Text>
          <TextInput
            style={styles.otpInput}
            placeholder="0000"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            maxLength={4}
            value={otp}
            onChangeText={setOtp}
            editable={!loading}
            textAlign="center"
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <PrimaryButton
            label={loading ? 'Verifying...' : 'Verify OTP'}
            onPress={handleVerify}
            disabled={loading}
          />

          <View style={styles.resendContainer}>
            <Text style={styles.resendText}>Didn't receive the OTP?</Text>
            {canResend ? (
              <TouchableOpacity onPress={handleResend}>
                <Text style={styles.resendLink}>Resend OTP</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.resendTimer}>Resend in {timer}s</Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  backButton: {
    marginBottom: spacing.lg,
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  header: {
    marginBottom: spacing.xxxl,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textMuted,
    lineHeight: 24,
  },
  phone: {
    fontWeight: '600',
    color: colors.text,
  },
  formContainer: {
    marginBottom: spacing.xxxl,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  otpInput: {
    fontSize: 48,
    fontWeight: '700',
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.xl,
    textAlign: 'center',
    color: colors.text,
    marginBottom: spacing.lg,
    backgroundColor: colors.surface,
  },
  error: {
    fontSize: 14,
    color: colors.danger,
    marginBottom: spacing.md,
    marginTop: -spacing.md,
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  resendText: {
    fontSize: 14,
    color: colors.textMuted,
    marginRight: spacing.sm,
  },
  resendLink: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  resendTimer: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
});
