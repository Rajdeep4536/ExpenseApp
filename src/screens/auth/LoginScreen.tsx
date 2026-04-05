import React, { useEffect, useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    ScrollView,
    SafeAreaView,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
} from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import {
    AlertCircleIcon,
    ArrowRightIcon,
    EyeIcon,
    EyeOffIcon,
    LoaderIcon,
    LockIcon,
    MailIcon,
} from '../../components/icons/AppIcons';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/theme';
import { useAuth } from '../../context/AuthContext';

type Props = {
    onBack?: () => void;
    onAuthSuccess?: () => void;
    onForgotPassword?: () => void;
};

export function LoginScreen({ onAuthSuccess, onBack: _onBack, onForgotPassword }: Props) {
    const { theme } = useTheme();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState('');
    const { loginWithEmail, signupWithEmail, error, clearError, otpLoading } = useAuth();

    useEffect(() => {
        return () => clearError();
    }, [clearError]);

    const handleAuthenticate = async () => {
        try {
            clearError();
            if (isSignUp) {
                if (password !== confirmPassword) {
                    throw new Error('Passwords do not match');
                }
                await signupWithEmail(email, password);
            } else {
                await loginWithEmail(email, password);
            }
            onAuthSuccess?.();
        } catch (err) {
            console.error('Auth error:', err);
        }
    };

    const isFormValid = Boolean(email.trim() && password.trim() && (!isSignUp || (confirmPassword.trim() && password === confirmPassword)));

    const statusBarStyle = theme.mode === 'dark' ? 'light-content' : 'dark-content';

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
            <StatusBar backgroundColor={theme.colors.background} barStyle={statusBarStyle} />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}>
                <ScrollView
                    style={styles.container}
                    contentContainerStyle={[
                        styles.content,
                        {
                            paddingTop: Platform.OS === 'android'
                                ? (StatusBar.currentHeight || 24) + spacing.xl * 2
                                : spacing.xl * 2
                        }
                    ]}
                    showsVerticalScrollIndicator={false}>
                    <View style={styles.header}>
                        <View style={[styles.mailHero, { backgroundColor: 'rgba(59, 81, 211, 0.08)' }]}>
                            <MailIcon color={theme.colors.primary} size={28} />
                        </View>
                        <Text style={[styles.title, { color: theme.colors.text }]}>Welcome</Text>
                        <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>Sign in or create an account to continue</Text>
                    </View>

                    <View style={styles.formContainer}>
                        <View>
                            <View style={[styles.inputRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                                <MailIcon color={theme.colors.textMuted} size={18} />
                                <TextInput
                                    style={[styles.input, { color: theme.colors.text }]}
                                    placeholder="Enter your email"
                                    placeholderTextColor={theme.colors.textMuted}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={email}
                                    onChangeText={setEmail}
                                    editable={!otpLoading}
                                />
                            </View>
                        </View>
                        <View>
                            <View style={[styles.inputRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                                <LockIcon color={theme.colors.textMuted} size={18} />
                                <TextInput
                                    style={[styles.input, { color: theme.colors.text }]}
                                    placeholder="Enter your password"
                                    placeholderTextColor={theme.colors.textMuted}
                                    secureTextEntry={!showPassword}
                                    value={password}
                                    onChangeText={setPassword}
                                    editable={!otpLoading}
                                />
                                <TouchableOpacity activeOpacity={0.8} onPress={() => setShowPassword(value => !value)}>
                                    {showPassword ? (
                                        <EyeOffIcon color={theme.colors.textMuted} size={18} />
                                    ) : (
                                        <EyeIcon color={theme.colors.textMuted} size={18} />
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>

                        {!isSignUp && onForgotPassword ? (
                            <TouchableOpacity
                                activeOpacity={0.8}
                                disabled={otpLoading}
                                onPress={onForgotPassword}
                                style={styles.forgotPasswordRow}>
                                <Text style={[styles.forgotPasswordText, { color: theme.colors.primary }]}>
                                    Forgot password?
                                </Text>
                            </TouchableOpacity>
                        ) : null}

                        {isSignUp && (
                            <View>
                                <View style={[styles.inputRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                                    <LockIcon color={theme.colors.textMuted} size={18} />
                                    <TextInput
                                        style={[styles.input, { color: theme.colors.text }]}
                                        placeholder="Confirm your password"
                                        placeholderTextColor={theme.colors.textMuted}
                                        secureTextEntry
                                        value={confirmPassword}
                                        onChangeText={setConfirmPassword}
                                        editable={!otpLoading}
                                    />
                                </View>
                            </View>
                        )}

                        {error && (
                            <View style={[styles.errorBox, { backgroundColor: theme.colors.dangerLight }]}>
                                <AlertCircleIcon color={theme.colors.danger} size={16} />
                                <Text style={[styles.error, { color: theme.colors.danger }]}>{error}</Text>
                            </View>
                        )}

                        <Text style={[styles.helper, { color: theme.colors.textMuted }]}>
                            Don't have an account? Continue to create one automatically.
                        </Text>
                        <PrimaryButton
                            label={otpLoading ? 'Processing...' : 'Continue'}
                            onPress={handleAuthenticate}
                            disabled={!isFormValid || otpLoading}
                            icon={
                                otpLoading ? (
                                    <LoaderIcon color="#FFFFFF" size={18} />
                                ) : (
                                    <ArrowRightIcon color="#FFFFFF" size={18} />
                                )
                            }
                        />
                    </View>

                    {/* Toggle Sign Up / Login */}
                    <View style={styles.toggleContainer}>
                        <Text style={[styles.toggleText, { color: theme.colors.textMuted }]}>
                            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
                        </Text>
                        <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
                            <Text style={[styles.toggleLink, { color: theme.colors.primary }]}>
                                {isSignUp ? 'Login' : 'Sign Up'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={[styles.footer, { color: theme.colors.textMuted }]}>
                        Your financial data is secure and encrypted
                    </Text>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    container: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xl,
    },
    topRow: {
        marginBottom: spacing.xl,
    },
    backButton: {
        alignItems: 'center',
        borderRadius: radius.md,
        borderWidth: 1,
        height: 40,
        justifyContent: 'center',
        width: 40,
    },
    header: {
        marginBottom: spacing.xxxl,
        alignItems: 'flex-start',
    },
    mailHero: {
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
        marginBottom: spacing.md,
    },
    subtitle: {
        fontSize: 14,
        lineHeight: 20,
    },
    formContainer: {
        marginBottom: spacing.xxxl,
        gap: spacing.md,
    },
    forgotPasswordRow: {
        alignSelf: 'flex-end',
    },
    forgotPasswordText: {
        fontSize: 14,
        fontWeight: '600',
    },
    inputRow: {
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: radius.lg,
        flexDirection: 'row',
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },
    input: {
        flex: 1,
        fontSize: 16,
    },
    lockIcon: {
        borderRadius: 6,
        borderWidth: 2,
        height: 14,
        width: 12,
    },
    errorBox: {
        alignItems: 'center',
        borderRadius: radius.md,
        flexDirection: 'row',
        gap: spacing.sm,
        padding: spacing.md,
    },
    error: {
        fontSize: 14,
        flex: 1,
    },
    helper: {
        fontSize: 12,
    },
    toggleContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    toggleText: {
        fontSize: 14,
    },
    toggleLink: {
        fontSize: 14,
        fontWeight: '600',
    },
    footer: {
        textAlign: 'center',
        fontSize: 12,
    },
});
