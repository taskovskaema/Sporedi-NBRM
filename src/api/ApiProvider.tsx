import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';

import { createQueryClient, persistCache, restoreCache } from './queryCache';
import { refreshOnForeground } from './refreshOnForeground';

type ApiProviderProps = { children: ReactNode; onReady: () => void };

export function ApiProvider({ children, onReady }: ApiProviderProps) {
  const [client] = useState(createQueryClient);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    const unsubscribe = persistCache(client);
    restoreCache(client)
      .catch(() => undefined)
      .finally(() => {
        setRestored(true);
        onReady();
      });
    return unsubscribe;
  }, [client, onReady]);

  useEffect(refreshOnForeground, []);

  return (
    <QueryClientProvider client={client}>{restored ? children : null}</QueryClientProvider>
  );
}
