import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { colors, themed, minTouchSize, radius, spacing } from '@/theme';

import { sameCategory, type CompareCategory } from './categories';

type CategoryDropdownProps = {
  categories: readonly CompareCategory[];
  savedCategory: CompareCategory;
  savedCount: number;
  value: CompareCategory;
  onChange: (category: CompareCategory) => void;
};

export function CategoryDropdown(props: CategoryDropdownProps) {
  const { categories, savedCategory, savedCount, value, onChange } = props;
  const t = useTexts();
  const [open, setOpen] = useState(false);
  const isSavedValue = value.type === 'saved';

  const choose = (category: CompareCategory) => {
    onChange(category);
    setOpen(false);
  };

  const option = (category: CompareCategory, extra?: string) => {
    const selected = sameCategory(category, value);
    return (
      <Pressable
        key={`${category.type}-${category.label}`}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        accessibilityLabel={extra ? `${category.label}, ${extra}` : category.label}
        onPress={() => choose(category)}
        style={({ pressed }) => [styles.option, (selected || pressed) && styles.chosen]}>
        {category.type === 'saved' ? <AppIcon name="heart" size={20} /> : null}
        <AppText
          variant={category.type === 'saved' ? 'bodyStrong' : 'body'}
          color="navy"
          style={styles.optionLabel}>
          {category.label}
        </AppText>
        {extra ? (
          <View style={styles.badge}>
            <AppText variant="caption" color="navy">
              {extra}
            </AppText>
          </View>
        ) : null}
        {selected ? <AppIcon name="checkmark" size={20} /> : null}
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${t.compareCategory}: ${value.label}`}
        onPress={() => setOpen(!open)}
        style={styles.trigger}>
        {isSavedValue ? <AppIcon name="heart" size={20} /> : null}
        <AppText variant="bodyStrong" style={styles.optionLabel}>
          {value.label}
        </AppText>
        <AppIcon name="chevronDown" size={22} />
      </Pressable>
      {open ? (
        <View style={styles.menu}>
          {categories.map((category) => option(category))}
          <View style={styles.divider} />
          {option(savedCategory, String(savedCount))}
        </View>
      ) : null}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { gap: spacing.xs },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  menu: {
    padding: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
  },
  chosen: { backgroundColor: colors.bgLight },
  optionLabel: { flex: 1 },
  badge: {
    minWidth: 28,
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.bgLight,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.xs,
    backgroundColor: colors.border,
  },
}));
