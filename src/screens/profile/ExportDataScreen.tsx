import React, { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AnimatedScreen } from '../../components/AnimatedScreen';
import { useBackToProfileOnHardwareBack } from './useBackToProfileOnHardwareBack';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { PressableScale } from '../../components/PressableScale';
import { ChevronLeftIcon, DownloadIcon, FileTextIcon, PdfReportIcon } from '../../components/icons/AppIcons';
import { shareFinancialPdfReport, shareTransactionsCsv } from '../../services/financialExportService';
import { useExpenseStore } from '../../store/expenseStore';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/theme';
import { useUserProfile } from './useUserProfile';
import { useFeedback } from '../../feedback/FeedbackProvider';
import { useNetworkGuard } from '../../hooks/useNetworkGuard';

type ExportFormat = 'csv' | 'pdf';

export function ExportDataScreen() {
  const navigation = useNavigation<any>();
  useBackToProfileOnHardwareBack();
  const { theme } = useTheme();
  const { showError, showInfo, showSuccess } = useFeedback();
  const { requireNetwork } = useNetworkGuard();
  const { user } = useUserProfile();
  const totalExpensesCount = useExpenseStore(store => store.expenses.length);
  const [isExporting, setIsExporting] = useState(false);
  const [exportKind, setExportKind] = useState<'csv' | 'pdf' | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const runExport = async (kind: ExportFormat) => {
    if (!user) {
      return;
    }

    try {
      setIsExporting(true);
      setExportKind(kind);
      let savedPath = '';
      if (kind === 'csv') {
        savedPath = await shareTransactionsCsv(user.uid);
      } else {
        savedPath = await shareFinancialPdfReport(user.uid);
      }
      const fileName = savedPath.split('/').pop() ?? 'file';
      showSuccess(`Saved to Downloads: ${fileName}`);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'NO_DATA') {
        showInfo('Add at least one transaction before exporting.');
      } else if (code === 'FILE_WRITE') {
        showError('Could not save file. Check storage permissions and try again.');
      } else if (code === 'PDF_FAILED') {
        showError('PDF generation failed. Please try again.');
      } else if (code === 'FETCH_FAILED') {
        showError('Could not load data. Check your connection and try again.');
      } else {
        if (__DEV__) {
          console.warn('[HisabWise][export] unexpected error', err);
        }
        showError('Export failed. Please try again.');
      }
    } finally {
      setIsExporting(false);
      setExportKind(null);
    }
  };

  const handleExport = () => {
    if (!user || isExporting) {
      return;
    }
    if (!requireNetwork('Export requires an internet connection.')) {
      return;
    }
    runExport(selectedFormat);
  };

  const renderFormatCard = (
    format: ExportFormat,
    icon: ReactNode,
    title: string,
    body: string,
    extra?: ReactNode,
  ) => {
    const selected = selectedFormat === format;
    return (
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: selected }}
        onPress={() => setSelectedFormat(format)}
        style={({ pressed }) => [
          styles.cardOuter,
          {
            borderColor: selected ? theme.colors.primary : theme.colors.border,
            borderWidth: selected ? 2 : 1,
            backgroundColor: selected ? theme.colors.primaryLight : theme.colors.surface,
            opacity: pressed ? 0.92 : 1,
          },
        ]}>
        <View style={styles.cardInner}>
          <View style={styles.cardHeaderRow}>
            <View style={[styles.badge, { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border }]}>
              {icon}
            </View>
            {selected ? (
              <View style={[styles.selectedPill, { backgroundColor: theme.colors.primary }]}>
                <Text style={styles.selectedPillText}>Selected</Text>
              </View>
            ) : null}
          </View>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>{title}</Text>
          <Text style={[styles.cardText, { color: theme.colors.textMuted }]}>{body}</Text>
          {extra}
        </View>
      </Pressable>
    );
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

        <Text style={[styles.hint, { color: theme.colors.textMuted }]}>
          {selectedFormat === 'csv'
            ? 'CSV export is selected. Tap PDF below to switch, then tap Export Data.'
            : 'PDF report is selected. Tap CSV below to switch, then tap Export Data.'}
        </Text>

        {renderFormatCard(
          'csv',
          <FileTextIcon color={theme.colors.primary} size={18} />,
          'CSV export',
          'Save all transactions as CSV (Date, Type, Category, Amount, Notes) on your device.',
          <Text style={[styles.meta, { color: theme.colors.textSoft }]}>
            {totalExpensesCount} {totalExpensesCount === 1 ? 'transaction' : 'transactions'} in your account
          </Text>,
        )}

        {renderFormatCard(
          'pdf',
          <PdfReportIcon color={theme.colors.primary} size={18} />,
          'PDF export',
          'Save a PDF report with summaries, category charts, monthly overview, and a transaction table.',
        )}

        <PrimaryButton
          disabled={isExporting}
          icon={<DownloadIcon color={theme.colors.surface} size={18} />}
          label={
            isExporting
              ? exportKind === 'pdf'
                ? 'Generating your report...'
                : 'Exporting...'
              : 'Export Data'
          }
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
    width: 40,
  },
  cardHeaderRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  cardInner: {
    padding: spacing.xl,
  },
  cardOuter: {
    borderRadius: radius.lg,
    marginBottom: spacing.lg,
    overflow: 'hidden',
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
  hint: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: spacing.md,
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
  selectedPill: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  selectedPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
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
