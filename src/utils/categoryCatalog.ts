import type React from 'react';
import {
  BriefcaseIcon,
  CarIcon,
  CoffeeIcon,
  DollarIcon,
  FilmIcon,
  GiftIcon,
  GridIcon,
  HeartIcon,
  PlaneIcon,
  ShoppingBagIcon,
  UtensilsIcon,
  ZapIcon,
} from '../components/icons/AppIcons';
import { expenseCategories, incomeCategories } from '../data/mockData';
import { colors } from '../theme/colors';
import type { CategoryIconId, UserCategory } from '../types/category';
import type { TransactionType } from '../types/expense';

type IconCmp = React.ComponentType<{ color?: string; size?: number }>;

export type SelectableCategory = {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  iconId: CategoryIconId;
  Icon: IconCmp;
  isCustom?: boolean;
};

const ICON_MAP: Record<CategoryIconId, IconCmp> = {
  utensils: UtensilsIcon,
  car: CarIcon,
  'shopping-bag': ShoppingBagIcon,
  zap: ZapIcon,
  film: FilmIcon,
  heart: HeartIcon,
  plane: PlaneIcon,
  grid: GridIcon,
  briefcase: BriefcaseIcon,
  gift: GiftIcon,
  dollar: DollarIcon,
  coffee: CoffeeIcon,
};

const isCategoryIconId = (value: string): value is CategoryIconId => value in ICON_MAP;

const CUSTOM_COLORS = [colors.chart1, colors.chart2, colors.chart3, colors.chart4, colors.chart5];

const hash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
};

const customColor = (name: string) => CUSTOM_COLORS[hash(name) % CUSTOM_COLORS.length];

const normalizeDefaults = (): SelectableCategory[] => [
  ...expenseCategories.map(c => ({ ...c, type: 'expense' as const })),
  ...incomeCategories.map(c => ({ ...c, type: 'income' as const })),
].map(c => ({
  id: c.id,
  name: c.name,
  type: c.type,
  color: c.color,
  Icon: c.Icon,
  iconId: c.iconId && isCategoryIconId(c.iconId) ? c.iconId : 'grid',
}));

const DEFAULTS = normalizeDefaults();

export const defaultCategoriesByType = (type: TransactionType): SelectableCategory[] =>
  DEFAULTS.filter(c => c.type === type);

export const iconOptions: { id: CategoryIconId; label: string; Icon: IconCmp }[] = [
  { id: 'utensils', label: 'Food', Icon: UtensilsIcon },
  { id: 'car', label: 'Travel', Icon: CarIcon },
  { id: 'shopping-bag', label: 'Shopping', Icon: ShoppingBagIcon },
  { id: 'briefcase', label: 'Work', Icon: BriefcaseIcon },
  { id: 'gift', label: 'Bonus', Icon: GiftIcon },
  { id: 'dollar', label: 'Money', Icon: DollarIcon },
  { id: 'grid', label: 'General', Icon: GridIcon },
];

export const mapUserCategoryToSelectable = (item: UserCategory): SelectableCategory => ({
  id: `custom:${item.id}`,
  name: item.name,
  type: item.type,
  color: customColor(item.name),
  iconId: item.icon,
  Icon: ICON_MAP[item.icon] ?? GridIcon,
  isCustom: true,
});

export const mergeCategories = (
  type: TransactionType,
  userCategories: UserCategory[],
): SelectableCategory[] => {
  const defaults = defaultCategoriesByType(type);
  const custom = userCategories
    .filter(c => c.type === type)
    .map(mapUserCategoryToSelectable);

  const byName = new Map<string, SelectableCategory>();
  defaults.forEach(c => byName.set(c.name.toLowerCase(), c));
  custom.forEach(c => byName.set(c.name.toLowerCase(), c));

  return Array.from(byName.values());
};

