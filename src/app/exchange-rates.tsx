import { MessageView } from '@/components/MessageView';
import { Screen } from '@/components/Screen';

export default function ExchangeRatesScreen() {
  return (
    <Screen>
      <MessageView icon="exchange" title="Курсна листа" />
    </Screen>
  );
}
