import React from 'react';
import { StyleSheet, View } from 'react-native';
import { expenseCategories } from '../data/mockData';
import { CategoryChip } from './CategoryChip';
import { spacing } from '../theme/theme';

type Category = {
  id: string;
  name: string;
  color: string;
  Icon: React.ComponentType<any>;
};

type Props = {
  selectedCategory: string | null;
  onSelectCategory: (categoryId: string) => void;
  categories?: Category[];
};

export function CategorySelector({ onSelectCategory, selectedCategory, categories = expenseCategories }: Props) {
  return (
    <View style={styles.categoryGrid}>
      {categories.map(category => (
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
    justifyContent: 'space-between',
    marginHorizontal: -spacing.sm,
    paddingVertical: spacing.xs,
  },
});
