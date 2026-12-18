import { Pressable, StyleSheet, View } from 'react-native';

import type { Offer } from '@/api/types';
import { AppIcon } from '@/components/AppIcon';
import { useTexts } from '@/i18n/language';
import { colors, themed, minTouchSize, spacing } from '@/theme';

import { useSaved } from './SavedProvider';

type SaveToggleProps = { offer: Offer; onDark?: boolean };

export function SaveToggle({ offer, onDark = false }: SaveToggleProps) {
  const t = useTexts();
  const { isSaved, toggle } = useSaved();
  const saved = isSaved(offer);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: saved }}
      accessibilityLabel={saved ? t.unsaveOffer : t.saveOffer}
      onPress={() => toggle(offer)}
      style={({ pressed }) => [styles.icon, pressed && styles.pressed]}>
      <View style={[styles.badge, saved && (onDark ? styles.badgeSavedDark : styles.badgeSaved)]}>
        <AppIcon
          name={saved ? 'heartFilled' : 'heart'}
          size={24}
          color={saved ? (onDark ? colors.onGold : colors.white) : onDark ? colors.white : colors.navy}
        />
      </View>
    </Pressable>
  );
}

const styles = themed(() => StyleSheet.create({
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
  badgeSaved: { backgroundColor: colors.primary },
  badgeSavedDark: { backgroundColor: colors.gold },
  pressed: { opacity: 0.55 },
}));
