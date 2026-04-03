import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { AppCard } from '../components/AppCard';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import {
    BellIcon,
    DownloadIcon,
    HelpCircleIcon,
    LogOutIcon,
    MoonIcon,
    PenIcon,
    ShieldIcon,
    SunIcon,
} from '../components/icons/AppIcons';
import { spacing, radius, shadows } from '../theme/theme';

export function ProfileScreen() {
    const { theme, toggleTheme } = useTheme();
    const { logout } = useAuth();

    const handleLogout = async () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            {
                text: 'Cancel',
                onPress: () => { },
                style: 'cancel',
            },
            {
                text: 'Logout',
                onPress: async () => {
                    try {
                        await logout();
                    } catch {
                        Alert.alert('Error', 'Failed to logout. Please try again.');
                    }
                },
                style: 'destructive',
            },
        ]);
    };

    const menuItems = [
        { label: 'Notifications', description: 'Manage alerts and reminders', Icon: BellIcon },
        { label: 'Privacy & Security', description: 'Control your data', Icon: ShieldIcon },
        { label: 'Export Data', description: 'Download your expenses', Icon: DownloadIcon },
        { label: 'Help & Support', description: 'FAQs and contact us', Icon: HelpCircleIcon },
    ];

    return (
        <ScreenContainer>
            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                <AnimatedScreen>
                    <View style={styles.header}>
                        <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Account</Text>
                        <Text style={[styles.title, { color: theme.colors.text }]}>Profile</Text>
                    </View>

                    <AppCard style={[styles.userCard, shadows.card]}>
                        <View style={styles.userHeader}>
                            <View style={styles.avatarWrap}>
                                <View style={[styles.avatar, { backgroundColor: theme.colors.primary }]}>
                                    <Text style={styles.avatarText}>R</Text>
                                </View>
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    style={[styles.avatarEdit, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
                                    <PenIcon color={theme.colors.textMuted} size={12} />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.userInfo}>
                                <Text style={[styles.userName, { color: theme.colors.text }]}>Rajdeep</Text>
                                <Text style={[styles.userEmail, { color: theme.colors.textMuted }]}>rajdeep@example.com</Text>
                                <Text style={[styles.userPhone, { color: theme.colors.textMuted }]}>+91 98765 43210</Text>
                            </View>
                        </View>
                    </AppCard>

                    <View style={styles.statsContainer}>
                        <AppCard style={styles.statItem}>
                            <Text style={[styles.statValue, { color: theme.colors.text }]}>156</Text>
                            <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>Transactions</Text>
                        </AppCard>
                        <AppCard style={styles.statItem}>
                            <Text style={[styles.statValue, { color: theme.colors.text }]}>4</Text>
                            <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>Groups</Text>
                        </AppCard>
                        <AppCard style={styles.statItem}>
                            <Text style={[styles.statValue, { color: theme.colors.text }]}>89</Text>
                            <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>Days Active</Text>
                        </AppCard>
                    </View>

                    <View style={styles.section}>
                        <AppCard style={styles.preferenceItem}>
                            <View style={styles.preferenceRow}>
                                <View style={styles.preferenceContent}>
                                    <View style={[styles.preferenceIconWrap, { backgroundColor: theme.colors.accent }]}>
                                        {theme.mode === 'dark' ? (
                                            <MoonIcon color={theme.colors.accentForeground} size={18} />
                                        ) : (
                                            <SunIcon color={theme.colors.accentForeground} size={18} />
                                        )}
                                    </View>
                                    <View>
                                        <Text style={[styles.preferenceLabel, { color: theme.colors.text }]}>Dark Mode</Text>
                                        <Text style={[styles.preferenceValue, { color: theme.colors.textMuted }]}>
                                            {theme.mode === 'dark' ? 'On' : 'Off'}
                                        </Text>
                                    </View>
                                </View>
                                <TouchableOpacity
                                    activeOpacity={0.85}
                                    onPress={toggleTheme}
                                    style={[
                                        styles.themeToggle,
                                        { backgroundColor: theme.mode === 'dark' ? theme.colors.primary : theme.colors.surfaceAlt },
                                    ]}>
                                    <View
                                        style={[
                                            styles.themeToggleKnob,
                                            theme.mode === 'dark' ? styles.themeToggleKnobActive : null,
                                        ]}
                                    />
                                </TouchableOpacity>
                            </View>
                        </AppCard>
                    </View>

                    <View style={styles.section}>
                        <SectionHeader title="Settings" />
                        {menuItems.map((item) => (
                            <TouchableOpacity
                                key={item.label}
                                style={[styles.menuItem, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                                <View style={[styles.menuIconWrap, { backgroundColor: theme.colors.accent }]}>
                                    <item.Icon color={theme.colors.accentForeground} size={18} />
                                </View>
                                <View style={styles.menuTextWrap}>
                                    <Text style={[styles.menuLabel, { color: theme.colors.text }]}>{item.label}</Text>
                                    <Text style={[styles.menuDescription, { color: theme.colors.textMuted }]}>
                                        {item.description}
                                    </Text>
                                </View>
                                <Text style={[styles.menuArrow, { color: theme.colors.textMuted }]}>›</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <TouchableOpacity
                        style={[styles.logoutButton, { backgroundColor: theme.colors.dangerLight }]}
                        onPress={handleLogout}>
                        <LogOutIcon color={theme.colors.danger} size={18} />
                        <Text style={[styles.logoutText, { color: theme.colors.danger }]}>Log Out</Text>
                    </TouchableOpacity>

                    <Text style={[styles.version, { color: theme.colors.textMuted }]}>Version 1.0.0</Text>
                </AnimatedScreen>
            </ScrollView>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        marginBottom: spacing.xl,
    },
    eyebrow: {
        fontSize: 14,
        fontWeight: '500',
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        marginTop: spacing.xs,
    },
    userCard: {
        marginBottom: spacing.xl,
        padding: spacing.lg,
    },
    userHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarWrap: {
        marginRight: spacing.lg,
        position: 'relative',
    },
    avatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarEdit: {
        alignItems: 'center',
        borderRadius: 12,
        borderWidth: 1,
        bottom: -2,
        height: 24,
        justifyContent: 'center',
        position: 'absolute',
        right: -2,
        width: 24,
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 24,
        fontWeight: '700',
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: spacing.xs,
    },
    userEmail: {
        fontSize: 13,
    },
    userPhone: {
        fontSize: 12,
        marginTop: 2,
    },
    statsContainer: {
        flexDirection: 'row',
        gap: spacing.sm,
        marginBottom: spacing.xl,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.lg,
    },
    statValue: {
        fontSize: 24,
        fontWeight: '700',
    },
    statLabel: {
        fontSize: 12,
        fontWeight: '500',
        marginTop: 4,
    },
    section: {
        marginBottom: spacing.xl,
    },
    preferenceItem: {
        padding: spacing.lg,
    },
    preferenceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    preferenceContent: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: spacing.md,
    },
    preferenceIconWrap: {
        alignItems: 'center',
        borderRadius: radius.md,
        height: 40,
        justifyContent: 'center',
        width: 40,
    },
    preferenceLabel: {
        fontSize: 14,
        fontWeight: '600',
    },
    preferenceValue: {
        fontSize: 12,
        marginTop: 2,
    },
    themeToggle: {
        borderRadius: 14,
        height: 28,
        justifyContent: 'center',
        paddingHorizontal: 4,
        width: 48,
    },
    themeToggleKnob: {
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        height: 20,
        width: 20,
    },
    themeToggleKnobActive: {
        alignSelf: 'flex-end',
    },
    menuItem: {
        alignItems: 'center',
        borderRadius: radius.lg,
        borderWidth: 1,
        flexDirection: 'row',
        marginBottom: spacing.sm,
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.lg,
    },
    menuIconWrap: {
        alignItems: 'center',
        borderRadius: radius.md,
        height: 40,
        justifyContent: 'center',
        marginRight: spacing.md,
        width: 40,
    },
    menuTextWrap: {
        flex: 1,
    },
    menuLabel: {
        fontSize: 14,
        fontWeight: '500',
    },
    menuDescription: {
        fontSize: 12,
        marginTop: 2,
    },
    menuArrow: {
        fontSize: 20,
    },
    logoutButton: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: spacing.sm,
        justifyContent: 'center',
        marginVertical: spacing.xl,
        paddingVertical: spacing.lg,
        borderRadius: radius.md,
    },
    logoutText: {
        fontSize: 15,
        fontWeight: '600',
    },
    version: {
        textAlign: 'center',
        fontSize: 12,
        marginBottom: spacing.xl,
    },
});
