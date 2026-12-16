import type { ErrorBoundaryProps } from 'expo-router';

import { Button } from './Button';
import { MessageView } from './MessageView';
import { Screen } from './Screen';

export function ErrorScreen({ retry }: ErrorBoundaryProps) {
  return (
    <Screen padTop>
      <MessageView
        icon="warning"
        title="Настана неочекувана грешка"
        message="Обидете се повторно. Ако грешката се повтори, затворете ја и отворете ја апликацијата."
      />
      <Button title="Обиди се повторно" icon="updated" onPress={retry} />
    </Screen>
  );
}
