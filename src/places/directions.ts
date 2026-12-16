import { Platform } from 'react-native';

import type { Coordinates } from './types';

export function directionsUrl({ latitude, longitude }: Coordinates): string {
  const destination = `${latitude},${longitude}`;
  return Platform.OS === 'ios'
    ? `https://maps.apple.com/?daddr=${destination}`
    : `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
}
