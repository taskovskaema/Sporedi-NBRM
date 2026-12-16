import { Linking } from 'react-native';

import { Button } from '@/components/Button';
import { Notice } from '@/components/Notice';

import type { LocationStatus } from './useUserLocation';

export function LocationNotice({ status }: { status: LocationStatus }) {
  if (status === 'denied') {
    return (
      <Notice message="Немате дозволено пристап до локацијата. Мапата и листата работат и без неа.">
        <Button
          title="Отвори поставки"
          variant="secondary"
          onPress={() => Linking.openSettings()}
        />
      </Notice>
    );
  }
  return status === 'unavailable' ? (
    <Notice message="Локацијата моментално не е достапна. Проверете дали е вклучена на уредот." />
  ) : null;
}
