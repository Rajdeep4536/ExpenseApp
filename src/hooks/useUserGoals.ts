import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  createMonthlyCategoryCapGoal,
  deleteGoal,
  subscribeToUserGoals,
  updateGoalTargetAmount,
} from '../services/goalService';
import type { UserGoal } from '../types/goal';

export function useUserGoals() {
  const { user } = useAuth();
  const [items, setItems] = useState<UserGoal[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user?.uid) {
      setItems([]);
      return;
    }
    setLoading(true);
    const unsub = subscribeToUserGoals(
      user.uid,
      list => {
        setItems(list);
        setLoading(false);
      },
      () => setLoading(false),
    );
    return () => unsub();
  }, [user?.uid]);

  const activeGoals = useMemo(() => items.filter(g => g.status === 'active'), [items]);

  const createGoal = async (payload: { category: string; targetAmount: number; monthKey?: string }) => {
    if (!user?.uid) throw new Error('UNAUTHENTICATED');
    return createMonthlyCategoryCapGoal(user.uid, payload);
  };

  const updateGoalTarget = async (goalId: string, targetAmount: number) => {
    if (!user?.uid) throw new Error('UNAUTHENTICATED');
    return updateGoalTargetAmount(user.uid, goalId, targetAmount);
  };

  const removeGoal = async (goalId: string) => {
    if (!user?.uid) throw new Error('UNAUTHENTICATED');
    return deleteGoal(user.uid, goalId);
  };

  return {
    items,
    activeGoals,
    loading,
    createGoal,
    updateGoalTarget,
    removeGoal,
  };
}
