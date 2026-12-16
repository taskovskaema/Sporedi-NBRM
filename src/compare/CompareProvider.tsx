import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';

import type { Offer } from '@/api/types';

import {
  isCompared,
  MAX_COMPARED,
  parseSelection,
  toComparedOffer,
  toggleCompared,
  type ComparedOffer,
} from './selection';

const STORAGE_KEY = 'sporedi.compare.v1';

type CompareContextValue = {
  selection: readonly ComparedOffer[];
  isSelected: (offer: Offer) => boolean;
  toggle: (offer: Offer) => void;
  remove: (id: number) => void;
  clear: () => void;
};

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<readonly ComparedOffer[] | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => setSelection(parseSelection(stored)))
      .catch(() => setSelection([]));
  }, []);

  if (selection === null) {
    return null;
  }

  const update = (next: readonly ComparedOffer[]) => {
    setSelection(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
  };

  const toggle = (offer: Offer) => {
    const result = toggleCompared(selection, offer);
    if (result.outcome === 'full') {
      Alert.alert(
        `Може да споредите најмногу ${MAX_COMPARED} понуди`,
        'Отстранете една понуда од споредбата за да додадете друга.',
      );
      return;
    }
    if (result.outcome === 'otherKind') {
      Alert.alert(
        'Се споредуваат само понуди од ист вид',
        'Кредитите и депозитите не може да се споредуваат заедно. Да започне нова споредба со оваа понуда?',
        [
          { text: 'Откажи', style: 'cancel' },
          { text: 'Нова споредба', onPress: () => update([toComparedOffer(offer)]) },
        ],
      );
      return;
    }
    update(result.selection);
  };

  return (
    <CompareContext
      value={{
        selection,
        toggle,
        isSelected: (offer) => isCompared(selection, offer),
        remove: (id) => update(selection.filter((entry) => entry.id !== id)),
        clear: () => update([]),
      }}>
      {children}
    </CompareContext>
  );
}

export function useCompare(): CompareContextValue {
  const value = use(CompareContext);
  if (value === null) {
    throw new Error('useCompare must be used inside CompareProvider');
  }
  return value;
}
