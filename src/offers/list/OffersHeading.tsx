import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DataStatus } from '@/components/DataStatus';
import { useTexts } from '@/i18n/language';
import { colors, themed, spacing } from '@/theme';

import { SelectButton } from './SelectButton';

type OffersHeadingProps = {
  count: number | null;
  sortLabel: string;
  onSort: () => void;
  updatedAt: number;
  isOffline: boolean;
};

export function OffersHeading({ count, sortLabel, onSort, updatedAt, isOffline }: OffersHeadingProps) {
  const t = useTexts();
  return (
    <View style={styles.section}>
      <View style={styles.row}>
        <AppText variant="heading" accessibilityRole="header" style={styles.title}>
          {t.offersHeading}
        </AppText>
        <SelectButton
          label={t.sortOffers}
          accessibilityLabel={t.sortedBy(sortLabel)}
          leadingIcon="swap"
          trailingIcon="chevronDown"
          onPress={onSort}
        />
      </View>
      <AppText variant="caption" muted>
        {t.sortedBy(sortLabel)}
      </AppText>
      {count === null ? null : (
        <AppText variant="label" accessibilityLiveRegion="polite">
          {t.foundOffers(count)}
        </AppText>
      )}
      <DataStatus updatedAt={updatedAt} isOffline={isOffline} />
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  section: {
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.gold,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: { flexShrink: 1 },
}));
