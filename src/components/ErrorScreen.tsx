import type { ErrorBoundaryProps } from 'expo-router';

import { useTexts } from '@/i18n/language';

import { Button } from './Button';
import { MessageView } from './MessageView';
import { Screen } from './Screen';

export function ErrorScreen({ retry }: ErrorBoundaryProps) {
  const t = useTexts();
  return (
    <Screen padTop>
      <MessageView
        icon="warning"
        title={t.unexpectedError}
        message={t.unexpectedErrorHelp}
      />
      <Button title={t.retry} icon="updated" onPress={retry} />
    </Screen>
  );
}
