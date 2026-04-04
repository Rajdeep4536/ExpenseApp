import React from 'react';
import { StyleSheet, View } from 'react-native';
import { expenseCategories } from '../data/mockData';
import { CategoryChip } from './CategoryChip';
import { spacing } from '../theme/theme';

type Props = {
  selectedCategory: string | null;
  onSelectCategory: (categoryId: string) => void;
};

export function CategorySelector({ onSelectCategory, selectedCategory }: Props) {
  return (
    <View style={styles.categoryGrid}>
      {expenseCategories.map(category => (
        <CategoryChip
          key={category.id}
          Icon={category.Icon}
          color={category.color}
          isSelected={selectedCategory === category.id}
          label={category.name}
          onPress={() => onSelectCategory(category.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
});
