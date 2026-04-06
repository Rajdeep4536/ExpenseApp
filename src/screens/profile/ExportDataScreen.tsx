import React, { useState } from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AnimatedScreen } from '../../components/AnimatedScreen';
import { useBackToProfileOnHardwareBack } from './useBackToProfileOnHardwareBack';
import { AppCard } from '../../components/AppCard';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PressableScale } from '../../components/PressableScale';
import { ChevronLeftIcon, DownloadIcon, FileTextIcon } from '../../components/icons/AppIcons';
import { exportUserExpensesCsv } from '../../services/profileService';
import { useExpenseStore } from '../../store/expenseStore';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/theme';
import { useUserProfile } from './useUserProfile';

export function ExportDataScreen() {
  const navigation = useNavigation<any>();
  useBackToProfileOnHardwareBack();
  const { theme } = useTheme();
  const { user } = useUserProfile();
  const totalExpensesCount = useExpenseStore(store => store.expenses.length);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!user) {
      return;
    }

    try {
      setIsExporting(true);
      const csv = await exportUserExpensesCsv(user.uid);
      await Share.share({
        message: csv.content,
        title: csv.fileName,
      });
    } catch {
      Alert.alert('Export failed', 'Your data could not be exported right now.');
    } finally {
      setIsExporting(false);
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
            <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>Data</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Export Data</Text>
          </View>
        </View>

        <AppCard style={styles.card}>
          <View style={[styles.badge, { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border }]}>
            <FileTextIcon color={theme.colors.primary} size={18} />
          </View>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>CSV export</Text>
          <Text style={[styles.cardText, { color: theme.colors.textMuted }]}>
            Export every recorded expense for your account as a CSV you can share or save elsewhere.
          </Text>
          <Text style={[styles.meta, { color: theme.colors.textSoft }]}>
            {totalExpensesCount} {totalExpensesCount === 1 ? 'expense' : 'expenses'} ready to export
          </Text>
        </AppCard>

        <AppCard style={styles.card}>
          <View style={[styles.badge, { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border }]}>
            <DownloadIcon color={theme.colors.textMuted} size={18} />
          </View>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>PDF export</Text>
          <Text style={[styles.cardText, { color: theme.colors.textMuted }]}>
            PDF export can be added later without changing your data model. CSV is the supported production path today.
          </Text>
        </AppCard>

        <PrimaryButton
          icon={<DownloadIcon color={theme.colors.surface} size={18} />}
          label={isExporting ? 'Exporting...' : 'Export Data'}
          onPress={handleExport}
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
  card: {
    marginBottom: spacing.lg,
    padding: spacing.xl,
  },
  cardText: {
    fontSize: 13,
    lineHeight: 20,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '500',
  },
  iconButton: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  meta: {
    fontSize: 12,
    marginTop: spacing.md,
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
