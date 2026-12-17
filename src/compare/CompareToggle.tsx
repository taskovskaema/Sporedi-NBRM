import { Pressable, StyleSheet } from 'react-native';

import type { Offer } from '@/api/types';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { colors, minTouchSize, spacing, useLargeText } from '@/theme';

import { useCompare } from './CompareProvider';

type CompareToggleProps = {
  offer: Offer;
  compact?: boolean;
};

export function CompareToggle({ offer, compact = false }: CompareToggleProps) {
  const t = useTexts();
  const { isSelected, toggle } = useCompare();
  const selected = isSelected(offer);
  const largeText = useLargeText();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={t.addToComparison}
      onPress={() => toggle(offer)}
      hitSlop={compact ? spacing.xs : undefined}
      style={({ pressed }) => [
        compact ? styles.compact : styles.toggle,
        compact && !largeText && styles.compactWidth,
        pressed && styles.pressed,
      ]}>
      <AppIcon name={selected ? 'checked' : 'unchecked'} size={22} />
      <AppText
        variant={compact ? 'caption' : 'label'}
        color="navy"
        style={compact ? styles.compactLabel : styles.label}>
        {selected ? t.inComparison : t.addToComparison}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: minTouchSize,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.gold,
  },
  compact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: minTouchSize - spacing.sm,
    alignSelf: 'flex-start',
    paddingLeft: spacing.sm,
    paddingRight: spacing.xs,
    borderRadius: 999,
    backgroundColor: colors.bgLight,
  },
  compactWidth: { maxWidth: 136 },
  pressed: { opacity: 0.7 },
  label: { flex: 1 },
  compactLabel: { flexShrink: 1 },
});
