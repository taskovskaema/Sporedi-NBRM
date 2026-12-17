import { Pressable, StyleSheet, View } from 'react-native';

import type { Offer } from '@/api/types';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { colors, minTouchSize, spacing } from '@/theme';

import { useSaved } from './SavedProvider';

type SaveToggleProps = {
  offer: Offer;
  withLabel?: boolean;
};

export function SaveToggle({ offer, withLabel = false }: SaveToggleProps) {
  const t = useTexts();
  const { isSaved, toggle } = useSaved();
  const saved = isSaved(offer);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: saved }}
      accessibilityLabel={saved ? t.unsaveOffer : t.saveOffer}
      onPress={() => toggle(offer)}
      style={({ pressed }) => [withLabel ? styles.row : styles.icon, pressed && styles.pressed]}>
      <View style={[styles.badge, saved && styles.badgeSaved]}>
        <AppIcon name={saved ? 'heartFilled' : 'heart'} size={24} color={saved ? colors.white : colors.navy} />
      </View>
      {withLabel ? (
        <AppText variant="label" color="navy" style={styles.label}>
          {saved ? t.savedOffer : t.saveOffer}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: minTouchSize,
    height: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    width: minTouchSize - spacing.sm,
    height: minTouchSize - spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: (minTouchSize - spacing.sm) / 2,
    backgroundColor: 'transparent',
  },
  badgeSaved: { backgroundColor: colors.navy },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: minTouchSize,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.gold,
  },
  pressed: { opacity: 0.55 },
  label: { flex: 1 },
});
