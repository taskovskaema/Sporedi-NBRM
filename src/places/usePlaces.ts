import { useQuery } from '@tanstack/react-query';

import { ApiError } from '@/api/parse';
import { keepOnLaunch } from '@/api/queryCache';

import { fetchPlaces } from './placesApi';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const MAX_RETRIES = 3;
const FIRST_RETRY_MS = 4000;
const busyStatuses = [429, 502, 503, 504];

const isServerBusy = (error: Error) =>
  error instanceof ApiError && error.status !== null && busyStatuses.includes(error.status);

export const usePlaces = () =>
  useQuery({
    queryKey: [keepOnLaunch, 'places'],
    queryFn: fetchPlaces,
    staleTime: WEEK_MS,
    retry: (failures, error) => failures < MAX_RETRIES && isServerBusy(error),
    retryDelay: (attempt) => FIRST_RETRY_MS * 2 ** attempt,
  });
