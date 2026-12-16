import { Stack, useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { MessageView } from '@/components/MessageView';
import { Screen } from '@/components/Screen';
import { useTexts } from '@/i18n/language';

export default function NotFoundScreen() {
  const t = useTexts();
  const router = useRouter();
  return (
    <Screen>
      <Stack.Screen options={{ title: t.notFound }} />
      <MessageView icon="search" title={t.notFound} />
      <Button title={t.home} onPress={() => router.replace('/')} />
    </Screen>
  );
}
