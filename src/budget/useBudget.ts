import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { emptyBudget, parseBudget, type Budget } from './budget';

const STORAGE_KEY = 'sporedi.budget.v1';

export function useBudget() {
  const [budget, setBudget] = useState<Budget | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => setBudget(parseBudget(stored)))
      .catch(() => setBudget(emptyBudget));
  }, []);

  const update = (next: Budget) => {
    setBudget(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
  };

  const clear = () => {
    setBudget(emptyBudget);
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => undefined);
  };

  return { budget, update, clear };
}
