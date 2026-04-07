import { GamepadIcon } from '../components/icons/AppIcons';
import { expenseCategories, incomeCategories } from '../data/mockData';
import type { TransactionType } from '../types/expense';
import type { UserCategory } from '../types/category';
import { mapUserCategoryToSelectable } from './categoryCatalog';

/** Maximum amount for a single expense (₹5,00,000). */
export const MAX_SINGLE_EXPENSE_INR = 500_000;

const CATEGORY_META = new Map(
  [...expenseCategories, ...incomeCategories].flatMap(category => [
    [category.id.toLowerCase(), category],
    [category.name.toLowerCase(), category],
  ]),
);

const resolveCustomCategoryMeta = (
  categoryName: string,
  type: TransactionType | undefined,
  userCategories?: UserCategory[],
) => {
  if (!userCategories?.length) {
    return null;
  }

  const key = categoryName.trim().toLowerCase();
  if (!key) {
    return null;
  }

  const match = userCategories.find(item => {
    const nameMatch = item.name.trim().toLowerCase() === key;
    const typeMatch = type ? item.type === type : true;
    return nameMatch && typeMatch;
  });

  if (!match) {
    return null;
  }

  const mapped = mapUserCategoryToSelectable(match);
  return {
    color: mapped.color,
    Icon: mapped.Icon,
    id: mapped.id,
    name: mapped.name,
  };
};

export const getExpenseCategoryMeta = (
  categoryName: string,
  type?: TransactionType,
  userCategories?: UserCategory[],
) => {
  const customMeta = resolveCustomCategoryMeta(categoryName, type, userCategories);
  if (customMeta) {
    return customMeta;
  }

  const fallback = CATEGORY_META.get('other');

  return CATEGORY_META.get(categoryName.toLowerCase()) ?? fallback ?? {
    color: '#586280',
    Icon: GamepadIcon,
    id: 'other',
    name: 'Other',
  };
};

export const getExpenseIcon = (
  categoryName: string,
  type?: TransactionType,
  userCategories?: UserCategory[],
) => {
  const meta = getExpenseCategoryMeta(categoryName, type, userCategories);

  return meta.Icon ?? GamepadIcon;
};

export const getExpenseColor = (
  categoryName: string,
  type?: TransactionType,
  userCategories?: UserCategory[],
) => {
  const meta = getExpenseCategoryMeta(categoryName, type, userCategories);

  return meta.color;
};

export const formatExpenseDateLabel = (dateValue: string) => {
  const date = parseExpenseDate(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const parseExpenseDate = (dateValue: string) => {
  if (!dateValue) {
    return new Date(NaN);
  }

  const [year, month, day] = dateValue.split('-').map(Number);

  if (!year || !month || !day) {
    return new Date(dateValue);
  }

  return new Date(year, month - 1, day);
};

export const toExpenseDate = (date: Date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export const getTodayExpenseDate = () => toExpenseDate(new Date());
