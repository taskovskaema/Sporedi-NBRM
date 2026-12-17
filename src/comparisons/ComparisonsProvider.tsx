import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import {
  addComparison,
  deleteComparison,
  parseComparisons,
  renameComparison,
  type SavedComparison,
} from './comparisons';

const STORAGE_KEY = 'sporedi.comparisons.v1';

type ComparisonsContextValue = {
  comparisons: readonly SavedComparison[];
  add: (comparison: SavedComparison) => string;
  rename: (id: string, name: string) => void;
  remove: (id: string) => void;
};

const ComparisonsContext = createContext<ComparisonsContextValue | null>(null);

export function ComparisonsProvider({ children }: { children: ReactNode }) {
  const [comparisons, setComparisons] = useState<readonly SavedComparison[] | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => setComparisons(parseComparisons(stored)))
      .catch(() => setComparisons([]));
  }, []);

  if (comparisons === null) {
    return null;
  }

  const update = (next: readonly SavedComparison[]) => {
    setComparisons(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
  };

  return (
    <ComparisonsContext
      value={{
        comparisons,
        add: (comparison) => {
          const next = addComparison(comparisons, comparison);
          update(next);
          return next[0]?.id ?? comparison.id;
        },
        rename: (id, name) => update(renameComparison(comparisons, id, name)),
        remove: (id) => update(deleteComparison(comparisons, id)),
      }}>
      {children}
    </ComparisonsContext>
  );
}

export function useComparisons(): ComparisonsContextValue {
  const value = use(ComparisonsContext);
  if (value === null) {
    throw new Error('useComparisons must be used inside ComparisonsProvider');
  }
  return value;
}
