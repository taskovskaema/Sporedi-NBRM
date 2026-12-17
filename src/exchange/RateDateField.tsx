import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { colors, minTouchSize, radius, spacing } from '@/theme';

type RateDateFieldProps = { chosenDate: string; listDate: string; onPress?: () => void };

export function RateDateField({ chosenDate, listDate, onPress }: RateDateFieldProps) {
  const t = useTexts();
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.chooseRateDate(chosenDate)}
        accessibilityState={{ disabled: onPress === undefined }}
        disabled={onPress === undefined}
        onPress={onPress}
        style={({ pressed }) => [styles.field, pressed && styles.pressed]}>
        <AppIcon name="calendar" size={20} />
        <AppText variant="bodyStrong">{chosenDate}</AppText>
      </Pressable>
      <AppText variant="label" style={styles.listDate} accessibilityLiveRegion="polite">
        {t.rateListDate(listDate)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.navy,
    backgroundColor: colors.white,
  },
  pressed: { backgroundColor: colors.bgLight },
  listDate: { flexShrink: 1, flexGrow: 1 },
});
