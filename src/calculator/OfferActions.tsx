import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Offer } from '@/api/types';
import { useCompare } from '@/compare/CompareProvider';
import { Button } from '@/components/Button';
import { useTexts } from '@/i18n/language';
import { useSaved } from '@/saved/SavedProvider';
import { colors, themed, spacing } from '@/theme';

export function OfferActions({ offer }: { offer: Offer }) {
  const t = useTexts();
  const insets = useSafeAreaInsets();
  const saved = useSaved();
  const compare = useCompare();
  const isSaved = saved.isSaved(offer);
  const inComparison = compare.isSelected(offer);

  return (
    <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.sm }]}>
      <View style={styles.action}>
        <Button
          title={isSaved ? t.savedShort : t.saveShort}
          accessibilityLabel={isSaved ? t.unsaveOffer : t.saveOffer}
          icon={isSaved ? 'heartFilled' : 'heart'}
          variant="secondary"
          onPress={() => saved.toggle(offer)}
        />
      </View>
      <View style={styles.action}>
        <Button
          title={inComparison ? t.inComparison : t.compareShort}
          accessibilityLabel={inComparison ? t.inComparisonHint : t.addToComparison}
          icon={inComparison ? 'checkmark' : 'swap'}
          variant={inComparison ? 'secondary' : 'primary'}
          onPress={() => compare.toggle(offer)}
        />
      </View>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  action: { flex: 1 },
}));
