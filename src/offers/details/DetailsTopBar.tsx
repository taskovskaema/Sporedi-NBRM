import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Offer } from '@/api/types';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { SaveToggle } from '@/saved/SaveToggle';
import { HeaderBackground } from '@/chrome/HeaderBackground';
import { HeaderCurve } from '@/chrome/HeaderCurve';
import { HERO_TOP_COLOR } from '@/home/heroLayout';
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
    <>
      <View style={[styles.bar, { paddingTop: insets.top }]}>
        <HeaderBackground />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.backTo(listName)}
          onPress={goBack}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
          <AppIcon name="chevronLeft" size={24} color={colors.white} />
          <AppText variant="bodyStrong" color="white" numberOfLines={1} style={styles.backText}>
            {listName}
          </AppText>
        </Pressable>
        {offer && onShare ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.shareOffer}
            onPress={onShare}
            style={({ pressed }) => [styles.icon, pressed && styles.pressed]}>
            <AppIcon name="share" size={24} color={colors.white} />
          </Pressable>
        ) : null}
        {offer ? <SaveToggle offer={offer} onDark /> : null}
      </View>
      <HeaderCurve />
    </>
  );
}

const styles = themed(() => StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.xs,
    backgroundColor: HERO_TOP_COLOR,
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
