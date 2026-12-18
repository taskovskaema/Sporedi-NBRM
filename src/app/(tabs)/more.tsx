import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { AppearanceRow } from '@/appearance/AppearanceRow';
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
        {[
          ...toolList(t),
          { ...educationTool, title: t.education },
          { title: t.faqTitle, icon: 'info' as const, href: '/faq' as const },
          { title: t.termsTitle, icon: 'analysis' as const, href: '/terms' as const },
        ].map((tool) => (
          <LinkRow
            key={tool.title}
            title={tool.title}
            icon={tool.icon}
            onPress={() => router.push(tool.href)}
          />
        ))}
        <AppearanceRow />
      </View>
    </Screen>
  );
}
