import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useCompare } from '@/compare/CompareProvider';
import { AppIcon, type IconName } from '@/components/AppIcon';
import { colors, fonts, spacing } from '@/theme';

type TabDefinition = { name: string; title: string; icon: IconName };

const tabs: readonly TabDefinition[] = [
  { name: 'index', title: 'Почетна', icon: 'home' },
  { name: 'loans', title: 'Кредити', icon: 'loans' },
  { name: 'deposits', title: 'Депозити', icon: 'deposits' },
  { name: 'compare', title: 'Споредба', icon: 'compare' },
  { name: 'more', title: 'Повеќе', icon: 'more' },
];

export default function TabLayout() {
  const { selection } = useCompare();

  return (
    <Tabs
      screenOptions={{
        headerTitleStyle: { fontFamily: fonts.semiBold, color: colors.text },
        headerShadowVisible: false,
        headerTitleAlign: 'left',
        sceneStyle: { backgroundColor: colors.white },
        tabBarActiveTintColor: colors.navy,
        tabBarInactiveTintColor: colors.text,
        tabBarLabelStyle: styles.label,
        tabBarAllowFontScaling: false,
        tabBarStyle: styles.bar,
      }}>
      {tabs.map(({ name, title, icon }) => (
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

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.white, borderTopColor: colors.border },
  label: { fontFamily: fonts.medium, fontSize: 11 },
  badge: { backgroundColor: colors.gold, color: colors.navyDeep, fontFamily: fonts.semiBold },
  iconBox: { alignItems: 'center' },
  indicator: { position: 'absolute', top: -spacing.sm, width: spacing.xxl, height: spacing.xs / 2 },
  indicatorActive: { backgroundColor: colors.gold },
});
