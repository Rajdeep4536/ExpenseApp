import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { expenseCategories } from '../data/mockData';
import { CategoryChip } from './CategoryChip';
import { PressableScale } from './PressableScale';
import { PlusIcon } from './icons/AppIcons';
import { useTheme } from '../theme/ThemeContext';
import { spacing } from '../theme/theme';

type Category = {
  id: string;
  name: string;
  color: string;
  Icon: React.ComponentType<any>;
  isCustom?: boolean;
};

type Props = {
  selectedCategory: string | null;
  onSelectCategory: (categoryId: string) => void;
  categories?: Category[];
  onPressAddCategory?: () => void;
  onRequestDeleteCategory?: (category: Category) => void;
};

export function CategorySelector({
  onSelectCategory,
  selectedCategory,
  categories = expenseCategories,
  onPressAddCategory,
  onRequestDeleteCategory,
}: Props) {
  const { theme } = useTheme();

  return (
    <View style={styles.categoryGrid}>
      {categories.map(category => (
        <CategoryChip
          key={category.id}
          Icon={category.Icon}
          color={category.color}
          isSelected={selectedCategory === category.id}
          isCustom={category.isCustom}
          label={category.name}
          onLongPress={
            category.isCustom && onRequestDeleteCategory
              ? () => onRequestDeleteCategory(category)
              : undefined
          }
          onPress={() => onSelectCategory(category.id)}
          onPressDelete={
            category.isCustom && onRequestDeleteCategory
              ? () => onRequestDeleteCategory(category)
              : undefined
          }
        />
      ))}
      {onPressAddCategory ? (
        <PressableScale onPress={onPressAddCategory} scaleTo={0.94} style={styles.addWrapper}>
          <View style={[styles.addCard, { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border }]}>
            <View style={[styles.addIconWrap, { backgroundColor: theme.colors.primaryLight }]}>
              <PlusIcon size={16} color={theme.colors.primary} />
            </View>
            <Text style={[styles.addText, { color: theme.colors.text }]}>+ Add Category</Text>
          </View>
        </PressableScale>
      ) : null}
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
  addWrapper: {
    width: '47%',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  addCard: {
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 96,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  addIconWrap: {
    alignItems: 'center',
    borderRadius: 10,
    height: 32,
    justifyContent: 'center',
    marginBottom: 8,
    width: 32,
  },
  addText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
});
