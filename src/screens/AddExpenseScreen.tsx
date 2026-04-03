import React, { useMemo, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { AppCard } from '../components/AppCard';
import { CategoryChip } from '../components/CategoryChip';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SectionHeader } from '../components/SectionHeader';
import { CheckIcon, CloseIcon } from '../components/icons/AppIcons';
import { expenseCategories } from '../data/mockData';
import { radius, spacing } from '../theme/theme';

export function AddExpenseScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const isReady = useMemo(
    () => amount.trim().length > 0 && Boolean(selectedCategory),
    [amount, selectedCategory],
  );

  const handleSave = () => {
    if (!isReady) {
      return;
    }

    setSaved(true);
    setTimeout(() => {
      setAmount('');
      setNotes('');
      setSelectedCategory(null);
      setSaved(false);
    }, 1400);
  };

  return (
    <ScreenContainer>
      <AnimatedScreen>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.eyebrow, { color: theme.colors.textMuted }]}>New Expense</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Add Expense</Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('Home' as never)}
            style={({ pressed }) => [styles.closeButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, pressed && styles.closeButtonPressed]}>
            <CloseIcon color={theme.colors.text} size={18} />
          </Pressable>
        </View>

        <AppCard style={styles.amountCard}>
          <Text style={[styles.amountLabel, { color: theme.colors.textMuted }]}>Enter Amount</Text>
          <View style={styles.amountRow}>
            <Text style={[styles.currency, { color: theme.colors.text }]}>₹</Text>
            <TextInput
              keyboardType="number-pad"
              onChangeText={text => setAmount(text.replace(/[^0-9]/g, ''))}
              placeholder="0"
              placeholderTextColor={theme.colors.textMuted}
              style={[styles.amountInput, { color: theme.colors.text }]}
              value={amount}
            />
          </View>
        </AppCard>

        <View style={styles.section}>
          <SectionHeader title="Select Category" />
          <View style={styles.categoryGrid}>
            {expenseCategories.map(category => (
              <CategoryChip
                key={category.id}
                Icon={category.Icon}
                color={category.color}
                isSelected={selectedCategory === category.id}
                label={category.name}
                onPress={() => setSelectedCategory(category.id)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Notes (Optional)" />
          <TextInput
            multiline
            numberOfLines={3}
            onChangeText={setNotes}
            placeholder="Add a note..."
            placeholderTextColor={theme.colors.textMuted}
            style={[styles.notesInput, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.text }]}
            textAlignVertical="top"
            value={notes}
          />
        </View>

        <View style={styles.footer}>
          <PrimaryButton
            disabled={!isReady}
            icon={saved ? <CheckIcon color={theme.colors.surface} size={18} /> : undefined}
            label={saved ? 'Saved!' : 'Save Expense'}
            onPress={handleSave}
            success={saved}
          />
        </View>
      </AnimatedScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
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
  closeButton: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  closeButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  amountCard: {
    padding: spacing.xxl,
  },
  amountLabel: {
    fontSize: 12,
    marginBottom: spacing.sm,
    textAlign: 'center',
    fontWeight: '500',
  },
  amountRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  currency: {
    fontSize: 36,
    fontWeight: '700',
    marginRight: spacing.sm,
  },
  amountInput: {
    fontSize: 36,
    fontWeight: '700',
    minWidth: 128,
    textAlign: 'center',
  },
  section: {
    marginTop: spacing.lg,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  notesInput: {
    borderRadius: radius.md,
    borderWidth: 1,
    fontSize: 14,
    minHeight: 100,
    padding: spacing.lg,
  },
  footer: {
    marginBottom: spacing.lg,
    marginTop: 'auto',
    paddingTop: spacing.xl,
  },
});
