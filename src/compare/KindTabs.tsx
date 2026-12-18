import { Pressable, StyleSheet, View } from 'react-native';

import type { Offer } from '@/api/types';
import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { colors, themed, minTouchSize, radius, spacing } from '@/theme';

type KindTabsProps = {
  kind: Offer['kind'];
  onChange: (kind: Offer['kind']) => void;
};

export function KindTabs({ kind, onChange }: KindTabsProps) {
  const t = useTexts();
  const tabs = [
    { value: 'loan', label: t.loans },
    { value: 'deposit', label: t.deposits },
  ] as const;

  return (
    <View style={styles.tabs} accessibilityRole="tablist">
      {tabs.map(({ value, label }) => {
        const selected = value === kind;
        return (
          <Pressable
            key={value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(value)}
            style={[styles.tab, selected && styles.selected]}>
            <AppText variant={selected ? 'bodyStrong' : 'body'} color={selected ? 'onGold' : 'navy'}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    padding: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  tab: {
    flex: 1,
    minHeight: minTouchSize - spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
  },
  selected: { backgroundColor: colors.gold },
}));
