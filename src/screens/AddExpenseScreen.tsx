import React, {useMemo, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {Pressable, StyleSheet, Text, TextInput, View} from 'react-native';
import {AnimatedScreen} from '../components/AnimatedScreen';
import {AppCard} from '../components/AppCard';
import {CategoryChip} from '../components/CategoryChip';
import {PrimaryButton} from '../components/PrimaryButton';
import {ScreenContainer} from '../components/ScreenContainer';
import {SectionHeader} from '../components/SectionHeader';
import {CheckIcon, CloseIcon} from '../components/icons/AppIcons';
import {expenseCategories} from '../data/mockData';
import {colors} from '../theme/colors';
import {radius} from '../theme/theme';

export function AddExpenseScreen() {
  const navigation = useNavigation<any>();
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
            <Text style={styles.eyebrow}>New Expense</Text>
            <Text style={styles.title}>Add Expense</Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('Home' as never)}
            style={({pressed}) => [styles.closeButton, pressed && styles.closeButtonPressed]}>
            <CloseIcon color={colors.accentForeground} size={18} />
          </Pressable>
        </View>

        <AppCard style={styles.amountCard}>
          <Text style={styles.amountLabel}>Enter Amount</Text>
          <View style={styles.amountRow}>
            <Text style={styles.currency}>₹</Text>
            <TextInput
              keyboardType="number-pad"
              onChangeText={text => setAmount(text.replace(/[^0-9]/g, ''))}
              placeholder="0"
              placeholderTextColor="#B7BFCC"
              style={styles.amountInput}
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
            placeholderTextColor="#B7BFCC"
            style={styles.notesInput}
            textAlignVertical="top"
            value={notes}
          />
        </View>

        <View style={styles.footer}>
          <PrimaryButton
            disabled={!isReady}
            icon={saved ? <CheckIcon color={colors.surface} size={18} /> : undefined}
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
    marginBottom: 20,
    marginTop: 8,
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: 14,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 4,
  },
  closeButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  closeButtonPressed: {
    opacity: 0.8,
    transform: [{scale: 0.97}],
  },
  amountCard: {
    padding: 24,
  },
  amountLabel: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: 12,
    textAlign: 'center',
  },
  amountRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  currency: {
    color: colors.text,
    fontSize: 40,
    fontWeight: '800',
    marginRight: 4,
  },
  amountInput: {
    color: colors.text,
    fontSize: 42,
    fontWeight: '800',
    minWidth: 120,
    textAlign: 'center',
  },
  section: {
    marginTop: 24,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  notesInput: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    minHeight: 108,
    padding: 16,
  },
  footer: {
    marginTop: 28,
  },
});
