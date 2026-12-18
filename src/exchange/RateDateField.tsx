import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { colors, themed, minTouchSize, radius, spacing } from '@/theme';

type RateDateFieldProps = {
  chosenDate: string;
  listDate: string | null;
  onPress: () => void;
  onToday?: () => void;
};

export function RateDateField({ chosenDate, listDate, onPress, onToday }: RateDateFieldProps) {
  const t = useTexts();
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.chooseRateDate(chosenDate)}
          accessibilityHint={t.changeDate}
          onPress={onPress}
          style={({ pressed }) => [styles.pill, styles.field, pressed && styles.pressed]}>
          <AppIcon name="calendar" size={20} />
          <AppText variant="bodyStrong">{chosenDate}</AppText>
        </Pressable>
        {onToday ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.backToToday}
            onPress={onToday}
            style={({ pressed }) => [styles.pill, styles.today, pressed && styles.pressed]}>
            <AppText variant="label" color="white">
              {t.today}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {listDate === null ? null : (
        <AppText variant="label" accessibilityLiveRegion="polite">
          {t.rateListDate(listDate)}
        </AppText>
      )}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.navy,
  },
  field: { backgroundColor: colors.surface },
  today: { backgroundColor: colors.primary },
  pressed: { opacity: 0.7 },
}));
