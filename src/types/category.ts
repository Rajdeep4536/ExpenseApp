import type { TransactionType } from './expense';

export type CategoryIconId =
  | 'utensils'
  | 'car'
  | 'shopping-bag'
  | 'zap'
  | 'film'
  | 'heart'
  | 'plane'
  | 'grid'
  | 'briefcase'
  | 'gift'
  | 'dollar'
  | 'coffee';

export type UserCategory = {
  id: string;
  userId: string;
  name: string;
  type: TransactionType;
  icon: CategoryIconId;
  createdAt: number;
};

