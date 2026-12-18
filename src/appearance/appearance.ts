import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

import { getThemeVersion, setScheme, type Scheme } from '@/theme';

export type AppearanceMode = 'system' | 'light' | 'dark';

export const appearanceModes: readonly AppearanceMode[] = ['system', 'light', 'dark'];

const STORAGE_KEY = 'sporedi.appearance.v1';

let mode: AppearanceMode = 'system';
const listeners = new Set<() => void>();

const isMode = (value: unknown): value is AppearanceMode => appearanceModes.some((item) => item === value);

const systemScheme = (): Scheme => (Appearance.getColorScheme() === 'dark' ? 'dark' : 'light');

function notify(): void {
  listeners.forEach((listener) => listener());
}

function apply(next: AppearanceMode): void {
  mode = next;
  setScheme(next === 'system' ? systemScheme() : next);
  notify();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

Appearance.addChangeListener(() => {
  if (mode === 'system' && setScheme(systemScheme())) {
    notify();
  }
});

export const getAppearanceMode = (): AppearanceMode => mode;

export async function restoreAppearance(): Promise<void> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);
  apply(isMode(stored) ? stored : 'system');
}

export async function changeAppearance(next: AppearanceMode): Promise<void> {
  apply(next);
  await AsyncStorage.setItem(STORAGE_KEY, next).catch(() => undefined);
}

export const useAppearanceMode = (): AppearanceMode => useSyncExternalStore(subscribe, getAppearanceMode);

export const useThemeVersion = (): number => useSyncExternalStore(subscribe, getThemeVersion);
