import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { LinkRow } from '@/components/LinkRow';
import { Screen } from '@/components/Screen';
import { useTexts } from '@/i18n/language';
import { educationTool, toolList } from '@/navigation/tools';

export default function MoreScreen() {
  const t = useTexts();
  const router = useRouter();

  return (
    <Screen>
      <View>
        {[...toolList(t), { ...educationTool, title: t.education }].map((tool) => (
          <LinkRow
            key={tool.title}
            title={tool.title}
            icon={tool.icon}
            onPress={() => router.push(tool.href)}
          />
        ))}
      </View>
    </Screen>
  );
}
