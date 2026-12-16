import * as Location from 'expo-location';
import { useState } from 'react';

import type { Coordinates } from './types';

const RECENT_POSITION_MS = 5 * 60 * 1000;
const SEARCH_TIMEOUT_MS = 20 * 1000;

export type LocationStatus = 'idle' | 'searching' | 'found' | 'denied' | 'unavailable';

function currentPosition(): Promise<Location.LocationObject> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Location timeout')), SEARCH_TIMEOUT_MS);
    Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
      mayShowUserSettingsDialog: false,
    })
      .then(resolve, reject)
      .finally(() => clearTimeout(timer));
  });
}

export function useUserLocation() {
  const [status, setStatus] = useState<LocationStatus>('idle');
  const [position, setPosition] = useState<Coordinates | null>(null);

  const locate = async (): Promise<Coordinates | null> => {
    setStatus('searching');
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setStatus('denied');
        return null;
      }
      const recent = await Location.getLastKnownPositionAsync({ maxAge: RECENT_POSITION_MS });
      const { coords } = recent ?? (await currentPosition());
      const found = { latitude: coords.latitude, longitude: coords.longitude };
      setPosition(found);
      setStatus('found');
      return found;
    } catch {
      setStatus('unavailable');
      return null;
    }
  };

  return { status, position, locate };
}
