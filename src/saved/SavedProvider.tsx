import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import type { Offer } from '@/api/types';

import { isSaved, parseSaved, saveAllOffers, toggleSaved, type SavedOffer } from './saved';

const STORAGE_KEY = 'sporedi.saved.v1';

type SavedContextValue = {
  saved: readonly SavedOffer[];
  isSaved: (offer: Offer) => boolean;
  toggle: (offer: Offer) => void;
  remove: (entry: SavedOffer) => void;
  saveAll: (offers: readonly Offer[]) => { added: number; skipped: number };
};

const SavedContext = createContext<SavedContextValue | null>(null);

export function SavedProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<readonly SavedOffer[] | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => setSaved(parseSaved(stored)))
      .catch(() => setSaved([]));
  }, []);

  if (saved === null) {
    return null;
  }

  const update = (next: readonly SavedOffer[]) => {
    setSaved(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
  };

  return (
    <SavedContext
      value={{
        saved,
        isSaved: (offer) => isSaved(saved, offer),
        toggle: (offer) => update(toggleSaved(saved, offer)),
        remove: (entry) => update(saved.filter((item) => item !== entry)),
        saveAll: (offers) => {
          const result = saveAllOffers(saved, offers);
          if (result.added > 0) {
            update(result.saved);
          }
          return { added: result.added, skipped: result.skipped };
        },
      }}>
      {children}
    </SavedContext>
  );
}

export function useSaved(): SavedContextValue {
  const value = use(SavedContext);
  if (value === null) {
    throw new Error('useSaved must be used inside SavedProvider');
  }
  return value;
}
