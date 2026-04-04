import React, { useMemo, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { CalendarIcon, CheckIcon } from './icons/AppIcons';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing } from '../theme/theme';
import { formatExpenseDateLabel, parseExpenseDate, toExpenseDate } from '../utils/expenseDisplay';

type NativeDateTimePickerProps = {
  display?: 'default' | 'spinner' | 'calendar' | 'compact' | 'inline';
  mode: 'date';
  onChange: (_event: { type?: string }, selectedDate?: Date) => void;
  value: Date;
};

let NativeDateTimePicker: React.ComponentType<NativeDateTimePickerProps> | null = null;

try {
  NativeDateTimePicker = require('@react-native-community/datetimepicker').default;
} catch {
  NativeDateTimePicker = null;
}

type Props = {
  label?: string;
  onChange: (value: string) => void;
  value: string;
};

export function ExpenseDatePicker({ label = 'Date', onChange, value }: Props) {
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [fallbackDate, setFallbackDate] = useState<Date | null>(null);
  const parsedValue = useMemo(() => {
    const parsed = parseExpenseDate(value);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [value]);

  const handleChange = (_event: { type?: string }, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setIsOpen(false);
    }

    if (selectedDate) {
      onChange(toExpenseDate(selectedDate));
    }
  };

  const shiftFallbackDate = (days: number) => {
    const baseDate = fallbackDate ?? parsedValue;
    const nextDate = new Date(baseDate);
    nextDate.setDate(nextDate.getDate() + days);
    setFallbackDate(nextDate);
    onChange(toExpenseDate(nextDate));
  };

  const applyPresetDate = (date: Date) => {
    setFallbackDate(date);
    onChange(toExpenseDate(date));
    setIsOpen(false);
  };

  return (
    <>
      <Pressable
        onPress={() => setIsOpen(true)}
        style={({ pressed }) => [
          styles.field,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            opacity: pressed ? 0.9 : 1,
          },
        ]}>
        <View style={styles.fieldContent}>
          <CalendarIcon color={theme.colors.primary} size={18} />
          <View>
            <Text style={[styles.fieldLabel, { color: theme.colors.textMuted }]}>{label}</Text>
            <Text style={[styles.fieldValue, { color: theme.colors.text }]}>
              {formatExpenseDateLabel(value)}
            </Text>
          </View>
        </View>
      </Pressable>

      {Platform.OS === 'android' && isOpen && NativeDateTimePicker ? (
        <NativeDateTimePicker
          display="default"
          mode="date"
          onChange={handleChange}
          value={parsedValue}
        />
      ) : null}

      {(Platform.OS === 'ios' || !NativeDateTimePicker) ? (
        <Modal animationType="slide" onRequestClose={() => setIsOpen(false)} transparent visible={isOpen}>
          <View style={styles.modalBackdrop}>
            <View
              style={[
                styles.modalCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Select Date</Text>
                <Pressable onPress={() => setIsOpen(false)} style={styles.doneButton}>
                  <CheckIcon color={theme.colors.primary} size={18} />
                </Pressable>
              </View>
              {NativeDateTimePicker ? (
                <NativeDateTimePicker
                  display="spinner"
                  mode="date"
                  onChange={handleChange}
                  value={parsedValue}
                />
              ) : (
                <View style={styles.fallbackBody}>
                  <Text style={[styles.fallbackValue, { color: theme.colors.text }]}>
                    {formatExpenseDateLabel(value)}
                  </Text>
                  <View style={styles.fallbackRow}>
                    <Pressable
                      onPress={() => shiftFallbackDate(-1)}
                      style={[styles.fallbackButton, { borderColor: theme.colors.border }]}>
                      <Text style={[styles.fallbackButtonText, { color: theme.colors.text }]}>Previous Day</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => shiftFallbackDate(1)}
                      style={[styles.fallbackButton, { borderColor: theme.colors.border }]}>
                      <Text style={[styles.fallbackButtonText, { color: theme.colors.text }]}>Next Day</Text>
                    </Pressable>
                  </View>
                  <View style={styles.fallbackRow}>
                    <Pressable
                      onPress={() => applyPresetDate(new Date())}
                      style={[styles.fallbackButton, { borderColor: theme.colors.border }]}>
                      <Text style={[styles.fallbackButtonText, { color: theme.colors.text }]}>Today</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        const yesterday = new Date();
                        yesterday.setDate(yesterday.getDate() - 1);
                        applyPresetDate(yesterday);
                      }}
                      style={[styles.fallbackButton, { borderColor: theme.colors.border }]}>
                      <Text style={[styles.fallbackButtonText, { color: theme.colors.text }]}>Yesterday</Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          </View>
        </Modal>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    borderRadius: radius.md,
    borderWidth: 1,
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  fieldContent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  fieldValue: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 2,
  },
  modalBackdrop: {
    backgroundColor: 'rgba(0,0,0,0.32)',
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  modalCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  modalHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  doneButton: {
    padding: spacing.xs,
  },
  fallbackBody: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.md,
  },
  fallbackValue: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  fallbackRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  fallbackButton: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    flex: 1,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  fallbackButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
