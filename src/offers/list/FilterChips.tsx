import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { colors, themed, minTouchSize, radius, spacing } from '@/theme';

export type ActiveFilter = { key: string; label: string; onRemove: () => void };

type FilterChipsProps = { filters: readonly ActiveFilter[]; onClearAll: () => void };

export function FilterChips({ filters, onClearAll }: FilterChipsProps) {
  const t = useTexts();
  if (filters.length === 0) {
    return null;
  }
  return (
    <View style={styles.wrap}>
      {filters.map(({ key, label, onRemove }) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityLabel={t.removeFilter(label)}
          onPress={onRemove}
          style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
          <AppText variant="label" color="navy" style={styles.chipText}>
            {label}
          </AppText>
          <AppIcon name="close" size={16} color={colors.navy} />
        </Pressable>
      ))}
      <Pressable accessibilityRole="button" onPress={onClearAll} style={styles.clear}>
        <AppText variant="label" color="navy" style={styles.link}>
          {t.clearFilters}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    maxWidth: '100%',
    minHeight: minTouchSize - 4,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.bgLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { borderColor: colors.navy },
  chipText: { flexShrink: 1 },
  clear: { minHeight: minTouchSize - 4, justifyContent: 'center', paddingHorizontal: spacing.xs },
  link: { textDecorationLine: 'underline' },
}));
