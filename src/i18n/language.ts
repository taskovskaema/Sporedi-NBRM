import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { en } from './en';
import { mk, type Texts } from './mk';
import { sq } from './sq';

export type { Texts } from './mk';
export type Language = 'mk' | 'en' | 'sq';

export const languages: readonly Language[] = ['mk', 'sq', 'en'];
export const textsByLanguage: Readonly<Record<Language, Texts>> = { mk, en, sq };

const DEFAULT_LANGUAGE: Language = 'mk';
const STORAGE_KEY = 'sporedi.language.v1';

let current: Language = DEFAULT_LANGUAGE;
const listeners = new Set<() => void>();

const isLanguage = (value: unknown): value is Language => languages.some((item) => item === value);

function apply(language: Language): void {
  current = language;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getLanguage = (): Language => current;

export const getTexts = (): Texts => textsByLanguage[current];

export async function restoreLanguage(): Promise<void> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);
  apply(isLanguage(stored) ? stored : DEFAULT_LANGUAGE);
}

export async function changeLanguage(language: Language): Promise<void> {
  apply(language);
  await AsyncStorage.setItem(STORAGE_KEY, language).catch(() => undefined);
}

export const useLanguage = (): Language => useSyncExternalStore(subscribe, getLanguage);

export const useTexts = (): Texts => textsByLanguage[useLanguage()];
