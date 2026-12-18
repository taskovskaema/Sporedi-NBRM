import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { DENAR } from '@/format/format';
import { useTexts, type Texts } from '@/i18n/language';
import { colors, minTouchSize, radius, spacing, themed } from '@/theme';

export const unitOf = (currency: string | null, t: Texts): string =>
  currency === null || currency === DENAR ? t.denarsWord : currency;

export function CalcIntro({ message }: { message: string }) {
  const t = useTexts();
  const router = useRouter();
  return (
    <View style={styles.intro}>
      <AppText variant="heading" color="navyDeep" style={styles.center}>
        {message}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t.savedOffers}. ${t.pickFromSaved}`}
        onPress={() => router.push('/saved-offers')}
        style={({ pressed }) => [styles.saved, pressed && styles.pressed]}>
        <AppIcon name="heart" size={28} />
        <View style={styles.grow}>
          <AppText variant="bodyStrong" color="navyDeep">
            {t.savedOffers}
          </AppText>
          <AppText variant="caption" muted>
            {t.pickFromSaved}
          </AppText>
        </View>
        <AppIcon name="chevronRight" size={22} />
      </Pressable>
    </View>
  );
}

export function ApproximateNote({ message }: { message: string }) {
  return (
    <View style={styles.note}>
      <AppIcon name="info" size={20} />
      <AppText variant="caption" muted style={styles.grow}>
        {message}
      </AppText>
    </View>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    intro: { gap: spacing.lg },
    center: { textAlign: 'center' },
    saved: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      minHeight: minTouchSize + spacing.lg,
      padding: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      boxShadow: '0px 4px 14px rgba(1, 36, 82, 0.08)',
    },
    pressed: { opacity: 0.7 },
    grow: { flex: 1 },
    note: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  }),
);
