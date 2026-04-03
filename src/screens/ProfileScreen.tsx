import React from 'react';
import { StyleSheet, Text, View, ScrollView, Switch, TouchableOpacity } from 'react-native';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { AppCard } from '../components/AppCard';
import { useTheme } from '../theme/ThemeContext';
import { spacing, radius, shadows } from '../theme/theme';

export function ProfileScreen() {
    const { theme, toggleTheme } = useTheme();

    const menuItems = [
        { label: 'Notifications', icon: '🔔' },
        { label: 'Security & Privacy', icon: '🔒' },
        { label: 'Payment Methods', icon: '💳' },
        { label: 'Linked Accounts', icon: '🔗' },
        { label: 'Help & Support', icon: '❓' },
        { label: 'About Us', icon: 'ℹ️' },
    ];

    return (
        <ScreenContainer>
            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                <AnimatedScreen>
                    <View style={styles.header}>
                        <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Profile</Text>
                        <Text style={[styles.title, { color: theme.colors.text }]}>Account Settings</Text>
                    </View>

                    {/* User Card */}
                    <AppCard style={[styles.userCard, shadows.card]}>
                        <View style={styles.userHeader}>
                            <View style={[styles.avatar, { backgroundColor: theme.colors.primary }]}>
                                <Text style={styles.avatarText}>RD</Text>
                            </View>
                            <View style={styles.userInfo}>
                                <Text style={[styles.userName, { color: theme.colors.text }]}>Rajdeep</Text>
                                <Text style={[styles.userEmail, { color: theme.colors.textMuted }]}>rajdeep@example.com</Text>
                            </View>
                        </View>
                        <TouchableOpacity style={[styles.editButton, { backgroundColor: theme.colors.primary }]}>
                            <Text style={styles.editButtonText}>Edit Profile</Text>
                        </TouchableOpacity>
                    </AppCard>

                    {/* Account Stats */}
                    <View style={styles.statsContainer}>
                        <AppCard style={styles.statItem}>
                            <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>Total Spent</Text>
                            <Text style={[styles.statValue, { color: theme.colors.text }]}>₹12,450</Text>
                        </AppCard>
                        <AppCard style={styles.statItem}>
                            <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>This Month</Text>
                            <Text style={[styles.statValue, { color: theme.colors.text }]}>₹2,150</Text>
                        </AppCard>
                    </View>

                    {/* Preferences Section */}
                    <View style={styles.section}>
                        <SectionHeader title="Preferences" />
                        <AppCard style={styles.preferenceItem}>
                            <View style={styles.preferenceRow}>
                                <Text style={[styles.preferenceLabel, { color: theme.colors.text }]}>Dark Mode</Text>
                                <Switch
                                    value={theme.mode === 'dark'}
                                    onValueChange={toggleTheme}
                                    trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                                />
                            </View>
                        </AppCard>
                    </View>

                    {/* Menu Items */}
                    <View style={styles.section}>
                        <SectionHeader title="Settings" />
                        {menuItems.map((item, index) => (
                            <TouchableOpacity
                                key={index}
                                style={[
                                    styles.menuItem,
                                    { backgroundColor: theme.colors.surface },
                                    index !== menuItems.length - 1 && [styles.menuItemBorder, { borderBottomColor: theme.colors.border }],
                                ]}>
                                <Text style={[styles.menuIcon, { color: theme.colors.textMuted }]}>{item.icon}</Text>
                                <Text style={[styles.menuLabel, { color: theme.colors.text }]}>{item.label}</Text>
                                <Text style={[styles.menuArrow, { color: theme.colors.textMuted }]}>›</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Logout Button */}
                    <TouchableOpacity style={[styles.logoutButton, { backgroundColor: theme.colors.danger }]}>
                        <Text style={styles.logoutText}>Logout</Text>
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
        marginTop: spacing.sm,
    },
    eyebrow: {
        fontSize: 14,
        fontWeight: '500',
    },
    title: {
        fontSize: 32,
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
        marginBottom: spacing.lg,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.lg,
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 20,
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
    editButton: {
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        borderRadius: radius.md,
        alignItems: 'center',
    },
    editButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
    statsContainer: {
        flexDirection: 'row',
        gap: spacing.md,
        marginBottom: spacing.xl,
    },
    statItem: {
        flex: 1,
        padding: spacing.lg,
        alignItems: 'center',
    },
    statLabel: {
        fontSize: 12,
        marginBottom: spacing.sm,
        fontWeight: '500',
    },
    statValue: {
        fontSize: 20,
        fontWeight: '700',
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
    preferenceLabel: {
        fontSize: 16,
        fontWeight: '600',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.lg,
    },
    menuItemBorder: {
        borderBottomWidth: 1,
    },
    menuIcon: {
        fontSize: 20,
        marginRight: spacing.lg,
    },
    menuLabel: {
        flex: 1,
        fontSize: 15,
        fontWeight: '500',
    },
    menuArrow: {
        fontSize: 20,
    },
    logoutButton: {
        marginVertical: spacing.xl,
        paddingVertical: spacing.lg,
        borderRadius: radius.md,
        alignItems: 'center',
    },
    logoutText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    version: {
        textAlign: 'center',
        fontSize: 12,
        marginBottom: spacing.xl,
    },
});