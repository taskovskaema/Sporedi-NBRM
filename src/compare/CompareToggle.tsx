import { Pressable, StyleSheet } from 'react-native';

import type { Offer } from '@/api/types';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { colors, minTouchSize, spacing } from '@/theme';

import { useCompare } from './CompareProvider';

export function CompareToggle({ offer }: { offer: Offer }) {
  const { isSelected, toggle } = useCompare();
  const selected = isSelected(offer);

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel="Додај во споредба"
      onPress={() => toggle(offer)}
      style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}>
      <AppIcon name={selected ? 'checked' : 'unchecked'} size={22} />
      <AppText variant="label" color="navy" style={styles.label}>
        {selected ? 'Во споредба' : 'Додај во споредба'}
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
  pressed: { opacity: 0.7 },
  label: { flex: 1 },
});
