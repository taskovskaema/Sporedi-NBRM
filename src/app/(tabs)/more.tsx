import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { LinkRow } from '@/components/LinkRow';
import { Screen } from '@/components/Screen';
import { educationTool, tools } from '@/navigation/tools';

export default function MoreScreen() {
  const router = useRouter();

  return (
    <Screen>
      <View>
        {[...tools, educationTool].map((tool) => (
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
