import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Offer } from '@/api/types';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { SaveToggle } from '@/saved/SaveToggle';
import { colors, themed, minTouchSize, spacing } from '@/theme';

type DetailsTopBarProps = {
  kind: Offer['kind'];
  offer: Offer | null;
  onShare?: () => void;
};

export function DetailsTopBar({ kind, offer, onShare }: DetailsTopBarProps) {
  const t = useTexts();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const listName = kind === 'loan' ? t.loans : t.deposits;

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(kind === 'loan' ? '/loans' : '/deposits');
    }
  };

  return (
    <View style={[styles.bar, { paddingTop: insets.top }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.backTo(listName)}
        onPress={goBack}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
        <AppIcon name="chevronLeft" size={24} />
        <AppText variant="bodyStrong" color="navy" numberOfLines={1} style={styles.backText}>
          {listName}
        </AppText>
      </Pressable>
      {offer && onShare ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.shareOffer}
          onPress={onShare}
          style={({ pressed }) => [styles.icon, pressed && styles.pressed]}>
          <AppIcon name="share" size={24} />
        </Pressable>
      ) : null}
      {offer ? <SaveToggle offer={offer} /> : null}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.xs,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  back: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: minTouchSize,
  },
  backText: { flexShrink: 1 },
  icon: { width: minTouchSize, height: minTouchSize, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
}));
