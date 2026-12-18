import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { HeaderBack } from '@/chrome/HeaderBack';
import { HeaderBackground } from '@/chrome/HeaderBackground';
import { HeaderEmblem } from '@/chrome/HeaderEmblem';
import { ScreenFrame } from '@/chrome/ScreenFrame';
import { useCompare } from '@/compare/CompareProvider';
import { HERO_TOP_COLOR } from '@/home/heroLayout';
import { AppIcon, type IconName } from '@/components/AppIcon';
import { useTexts, type Texts } from '@/i18n/language';
import { colors, fonts, themed, spacing } from '@/theme';

type TabDefinition = { name: string; title: string; icon: IconName };

const tabDefinitions = (t: Texts): readonly TabDefinition[] => [
  { name: 'index', title: t.home, icon: 'home' },
  { name: 'loans', title: t.loans, icon: 'loans' },
  { name: 'deposits', title: t.deposits, icon: 'deposits' },
  { name: 'compare', title: t.comparison, icon: 'compare' },
  { name: 'more', title: t.more, icon: 'more' },
];

export default function TabLayout() {
  const t = useTexts();
  const { selection } = useCompare();

  return (
    <Tabs
      backBehavior="history"
      screenLayout={({ children, options }) => (
        <ScreenFrame curve={options.headerShown !== false}>{children}</ScreenFrame>
      )}
      screenOptions={{
        headerTitleStyle: { fontFamily: fonts.bold, fontSize: 24, color: colors.white },
        headerStyle: { backgroundColor: HERO_TOP_COLOR },
        headerBackground: () => <HeaderBackground />,
        headerLeft: () => <HeaderBack />,
        headerRight: () => <HeaderEmblem />,
        headerTintColor: colors.white,
        headerShadowVisible: false,
        headerTitleAlign: 'left',
        sceneStyle: { backgroundColor: colors.page },
        tabBarActiveTintColor: colors.navy,
        tabBarInactiveTintColor: colors.text,
        tabBarLabelStyle: styles.label,
        tabBarAllowFontScaling: false,
        tabBarStyle: styles.bar,
      }}>
      {tabDefinitions(t).map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarBadge: name === 'compare' && selection.length > 0 ? selection.length : undefined,
            tabBarBadgeStyle: styles.badge,
            headerShown: name !== 'index',
            tabBarIcon: ({ color, focused }) => (
              <View style={styles.iconBox}>
                <View style={[styles.indicator, focused && styles.indicatorActive]} />
                <AppIcon name={icon} color={color} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = themed(() => StyleSheet.create({
  bar: { backgroundColor: colors.surface, borderTopColor: colors.border },
  label: { fontFamily: fonts.medium, fontSize: 11 },
  badge: { backgroundColor: colors.gold, color: colors.primaryDeep, fontFamily: fonts.semiBold },
  iconBox: { alignItems: 'center' },
  indicator: { position: 'absolute', top: -spacing.sm, width: spacing.xxl, height: spacing.xs / 2 },
  indicatorActive: { backgroundColor: colors.gold },
}));
