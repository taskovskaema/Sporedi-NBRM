import AsyncStorage from '@react-native-async-storage/async-storage';

import { createQueryClient, doNotStore, persistCache, restoreCache } from '@/api/queryCache';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('offline cache', () => {
  beforeEach(() => AsyncStorage.clear());

  it('restores the last good response with its original time and marks it stale', async () => {
    const online = createQueryClient();
    const unsubscribe = persistCache(online);
    await online.fetchQuery({ queryKey: ['loans'], queryFn: async () => [{ id: 1 }] });
    const updatedAt = online.getQueryState(['loans'])?.dataUpdatedAt;
    unsubscribe();

    const offline = createQueryClient();
    await restoreCache(offline);
    const state = offline.getQueryState(['loans']);
    expect(state?.data).toEqual([{ id: 1 }]);
    expect(state?.dataUpdatedAt).toBe(updatedAt);
    expect(state?.isInvalidated).toBe(true);
  });

  it('does not overwrite the cache when a refresh fails', async () => {
    const client = createQueryClient();
    const unsubscribe = persistCache(client);
    await client.fetchQuery({ queryKey: ['loans'], queryFn: async () => ['good'] });
    await client
      .fetchQuery({
        queryKey: ['loans'],
        staleTime: 0,
        retry: false,
        queryFn: () => Promise.reject(new Error('offline')),
      })
      .catch(() => undefined);
    unsubscribe();

    const restored = createQueryClient();
    await restoreCache(restored);
    expect(restored.getQueryData(['loans'])).toEqual(['good']);
  });

  it('does not store queries marked to stay in memory', async () => {
    const client = createQueryClient();
    const unsubscribe = persistCache(client);
    await client.fetchQuery({ queryKey: ['kept'], queryFn: async () => 1 });
    await client.fetchQuery({ queryKey: ['memory'], queryFn: async () => 2, meta: doNotStore });
    unsubscribe();
    const stored = await AsyncStorage.getAllKeys();
    expect(stored.some((key) => key.includes('kept'))).toBe(true);
    expect(stored.some((key) => key.includes('memory'))).toBe(false);
  });

  it('ignores corrupted entries', async () => {
    await AsyncStorage.setItem('sporedi.cache.v1:broken', '{not json');
    const client = createQueryClient();
    await expect(restoreCache(client)).resolves.toBeUndefined();
    expect(client.getQueryCache().getAll()).toHaveLength(0);
  });
});
