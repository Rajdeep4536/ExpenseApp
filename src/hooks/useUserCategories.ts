import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { addUserCategory, deleteUserCategory, subscribeToUserCategories } from '../services/categoryService';
import type { CategoryIconId, UserCategory } from '../types/category';
import type { TransactionType } from '../types/expense';

export function useUserCategories() {
  const { user } = useAuth();
  const [items, setItems] = useState<UserCategory[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user?.uid) {
      setItems([]);
      return;
    }
    setLoading(true);
    const unsub = subscribeToUserCategories(
      user.uid,
      list => {
        setItems(list);
        setLoading(false);
      },
      () => setLoading(false),
    );
    return () => unsub();
  }, [user?.uid]);

  const createCategory = async (payload: { name: string; type: TransactionType; icon: CategoryIconId }) => {
    if (!user?.uid) {
      throw new Error('UNAUTHENTICATED');
    }
    return addUserCategory(user.uid, payload);
  };

  const removeCategory = async (categoryId: string) => {
    if (!user?.uid) {
      throw new Error('UNAUTHENTICATED');
    }
    return deleteUserCategory(user.uid, categoryId);
  };

  const byType = useMemo(
    () => ({
      expense: items.filter(x => x.type === 'expense'),
      income: items.filter(x => x.type === 'income'),
    }),
    [items],
  );

  return {
    items,
    byType,
    loading,
    createCategory,
    removeCategory,
  };
}

