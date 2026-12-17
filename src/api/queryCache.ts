import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, type QueryKey } from '@tanstack/react-query';

const STORAGE_PREFIX = 'sporedi.cache.v1:';
export const keepOnLaunch = 'keepOnLaunch';
export const doNotStore = { store: false } as const;
const RETRY_DELAY_MS = 1500;

type CacheEntry = { key: QueryKey; data: unknown; updatedAt: number };

function isCacheEntry(value: unknown): value is CacheEntry {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const entry = value as Partial<CacheEntry>;
  return Array.isArray(entry.key) && typeof entry.updatedAt === 'number' && entry.data !== undefined;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        gcTime: Infinity,
        networkMode: 'always',
        retry: 1,
        retryDelay: RETRY_DELAY_MS,
      },
    },
  });
}

export async function restoreCache(client: QueryClient): Promise<void> {
  const keys = (await AsyncStorage.getAllKeys()).filter((key) => key.startsWith(STORAGE_PREFIX));
  const rows = await AsyncStorage.multiGet(keys);
  for (const [, stored] of rows) {
    try {
      const entry: unknown = JSON.parse(stored ?? 'null');
      if (isCacheEntry(entry)) {
        client.setQueryData(entry.key, entry.data, { updatedAt: entry.updatedAt });
      }
    } catch {
      continue;
    }
  }
  await client.invalidateQueries({ predicate: ({ queryKey }) => queryKey[0] !== keepOnLaunch });
}

export function persistCache(client: QueryClient): () => void {
  return client.getQueryCache().subscribe((event) => {
    if (event.type !== 'updated' || event.action.type !== 'success' || event.action.manual) {
      return;
    }
    const { queryKey, queryHash, state, meta } = event.query;
    if (meta?.store === false) {
      return;
    }
    const entry: CacheEntry = {
      key: queryKey,
      data: state.data,
      updatedAt: state.dataUpdatedAt,
    };
    AsyncStorage.setItem(STORAGE_PREFIX + queryHash, JSON.stringify(entry)).catch(() => undefined);
  });
}
