import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
} from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/theme';

type Props = {
    onSubmit: (phoneNumber: string) => void;
};

export function PhoneAuthScreen({ onSubmit }: Props) {
    const { theme } = useTheme();
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const validatePhone = (phone: string) => {
        const phoneRegex = /^[0-9]{10}$/;
        return phoneRegex.test(phone);
    };

    const handleSubmit = () => {
        setError('');
        if (!phoneNumber.trim()) {
            setError('Please enter your phone number');
            return;
        }
        if (!validatePhone(phoneNumber)) {
            setError('Please enter a valid 10-digit phone number');
            return;
        }
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            onSubmit(phoneNumber);
        }, 1500);
    };

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={[styles.title, { color: theme.colors.text }]}>Welcome to SpendWise</Text>
                    <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>
                        Enter your phone number to get started
                    </Text>
                </View>

                <View style={styles.formContainer}>
                    <Text style={[styles.label, { color: theme.colors.text }]}>Phone Number</Text>
                    <View style={[styles.inputWrapper, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
                        <Text style={[styles.countryCode, { color: theme.colors.text }]}>+91</Text>
                        <TextInput
                            style={[styles.input, { color: theme.colors.text }]}
                            placeholder="9876543210"
                            placeholderTextColor={theme.colors.textMuted}
                            keyboardType="numeric"
                            maxLength={10}
                            value={phoneNumber}
                            onChangeText={setPhoneNumber}
                            editable={!loading}
                        />
                    </View>

                    {error ? <Text style={[styles.error, { color: theme.colors.danger }]}>{error}</Text> : null}

                    <PrimaryButton
                        label={loading ? 'Sending OTP...' : 'Send OTP'}
                        onPress={handleSubmit}
                        disabled={loading}
                    />

                    <View style={styles.divider}>
                        <View style={[styles.line, { backgroundColor: theme.colors.border }]} />
                        <Text style={[styles.dividerText, { color: theme.colors.textMuted }]}>or</Text>
                        <View style={[styles.line, { backgroundColor: theme.colors.border }]} />
                    </View>

                    <TouchableOpacity style={[styles.googleButton, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]} disabled={loading}>
                        <Text style={[styles.googleButtonText, { color: theme.colors.text }]}>Continue with Google</Text>
                    </TouchableOpacity>
                </View>

                <Text style={[styles.footer, { color: theme.colors.textMuted }]}>
                    We'll send you an OTP to verify your number
                </Text>
            </ScrollView>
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
        paddingVertical: spacing.xl,
        justifyContent: 'space-between',
    },
    header: {
        marginBottom: spacing.xxxl,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        marginBottom: spacing.md,
    },
    subtitle: {
        fontSize: 16,
        lineHeight: 24,
    },
    formContainer: {
        marginBottom: spacing.xxxl,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: spacing.md,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: radius.md,
        marginBottom: spacing.lg,
    },
    countryCode: {
        fontSize: 16,
        fontWeight: '600',
        paddingLeft: spacing.lg,
    },
    input: {
        flex: 1,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.lg,
        fontSize: 16,
    },
    error: {
        fontSize: 14,
        marginBottom: spacing.md,
        marginTop: -spacing.md,
    },
    button: {
        marginBottom: spacing.xl,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    line: {
        flex: 1,
        height: 1,
    },
    dividerText: {
        marginHorizontal: spacing.md,
        fontSize: 14,
    },
    googleButton: {
        borderWidth: 1,
        borderRadius: radius.md,
        paddingVertical: spacing.lg,
        alignItems: 'center',
    },
    googleButtonText: {
        fontSize: 16,
        fontWeight: '600',
    },
    footer: {
        textAlign: 'center',
        fontSize: 12,
    },
});
