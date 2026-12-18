import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppearanceRow } from '@/appearance/AppearanceRow';
import { LinkRow } from '@/components/LinkRow';
import { Screen } from '@/components/Screen';
import { useTexts } from '@/i18n/language';
import { educationTool, toolList } from '@/navigation/tools';
import { useTutorial } from '@/tutorial/TutorialProvider';
import { colors, radius, themed } from '@/theme';

export default function MoreScreen() {
  const t = useTexts();
  const router = useRouter();
  const tutorial = useTutorial();

  return (
    <Screen>
      <View style={styles.card}>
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
        <LinkRow title={t.tutorialMenu} icon="guide" onPress={tutorial.open} />
        <AppearanceRow />
      </View>
    </Screen>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    card: {
      overflow: 'hidden',
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      boxShadow: '0px 4px 14px rgba(1, 36, 82, 0.08)',
    },
  }),
);
