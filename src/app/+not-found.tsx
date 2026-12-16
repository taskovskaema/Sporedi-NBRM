import { Stack, useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { MessageView } from '@/components/MessageView';
import { Screen } from '@/components/Screen';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Страницата не постои' }} />
      <MessageView icon="search" title="Страницата не постои" />
      <Button title="Почетна" onPress={() => router.replace('/')} />
    </Screen>
  );
}
