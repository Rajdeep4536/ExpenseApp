import React, {useState} from 'react';
import {StyleSheet, Text, View, ScrollView, Switch, TouchableOpacity} from 'react-native';
import {AnimatedScreen} from '../components/AnimatedScreen';
import {ScreenContainer} from '../components/ScreenContainer';
import {SectionHeader} from '../components/SectionHeader';
import {AppCard} from '../components/AppCard';
import {colors} from '../theme/colors';
import {spacing, radius, shadows} from '../theme/theme';

export function ProfileScreen() {
  const [darkMode, setDarkMode] = useState(false);

  const menuItems = [
    {label: 'Notifications', icon: '🔔'},
    {label: 'Security & Privacy', icon: '🔒'},
    {label: 'Payment Methods', icon: '💳'},
    {label: 'Linked Accounts', icon: '🔗'},
    {label: 'Help & Support', icon: '❓'},
    {label: 'About Us', icon: 'ℹ️'},
  ];

  return (
    <ScreenContainer>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <AnimatedScreen>
          <View style={styles.header}>
            <Text style={styles.eyebrow}>Profile</Text>
            <Text style={styles.title}>Account Settings</Text>
          </View>

          {/* User Card */}
          <AppCard style={[styles.userCard, shadows.card]}>
            <View style={styles.userHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>RD</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>Rajdeep</Text>
                <Text style={styles.userEmail}>rajdeep@example.com</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.editButton}>
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          </AppCard>

          {/* Account Stats */}
          <View style={styles.statsContainer}>
            <AppCard style={styles.statItem}>
              <Text style={styles.statLabel}>Total Spent</Text>
              <Text style={styles.statValue}>₹12,450</Text>
            </AppCard>
            <AppCard style={styles.statItem}>
              <Text style={styles.statLabel}>This Month</Text>
              <Text style={styles.statValue}>₹2,150</Text>
            </AppCard>
          </View>

          {/* Preferences Section */}
          <View style={styles.section}>
            <SectionHeader title="Preferences" />
            <AppCard style={styles.preferenceItem}>
              <View style={styles.preferenceRow}>
                <Text style={styles.preferenceLabel}>Dark Mode</Text>
                <Switch
                  value={darkMode}
                  onValueChange={setDarkMode}
                  trackColor={{false: colors.border, true: colors.primary}}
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
                  index !== menuItems.length - 1 && styles.menuItemBorder,
                ]}>
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutButton}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>

          <Text style={styles.version}>Version 1.0.0</Text>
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
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '500',
  },
  title: {
    color: colors.text,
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
    backgroundColor: colors.primary,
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
    color: colors.text,
    marginBottom: spacing.xs,
  },
  userEmail: {
    fontSize: 13,
    color: colors.textMuted,
  },
  editButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.primary,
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
    color: colors.textMuted,
    marginBottom: spacing.sm,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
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
    color: colors.text,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuIcon: {
    fontSize: 20,
    marginRight: spacing.lg,
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
  },
  menuArrow: {
    fontSize: 20,
    color: colors.textMuted,
  },
  logoutButton: {
    marginVertical: spacing.xl,
    paddingVertical: spacing.lg,
    backgroundColor: colors.danger,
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
    color: colors.textMuted,
    marginBottom: spacing.xl,
  },
});