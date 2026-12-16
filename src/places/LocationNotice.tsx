import { Linking } from 'react-native';

import { Button } from '@/components/Button';
import { Notice } from '@/components/Notice';
import { useTexts } from '@/i18n/language';

import type { LocationStatus } from './useUserLocation';

export function LocationNotice({ status }: { status: LocationStatus }) {
  const t = useTexts();
  if (status === 'denied') {
    return (
      <Notice message={t.locationDenied}>
        <Button
          title={t.openSettings}
          variant="secondary"
          onPress={() => Linking.openSettings()}
        />
      </Notice>
    );
  }
  return status === 'unavailable' ? (
    <Notice message={t.locationUnavailable} />
  ) : null;
}
