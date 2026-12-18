import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { formatNumber } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { openLink } from '@/navigation/openLink';
import { colors, themed, spacing } from '@/theme';

import { directionsUrl } from './directions';
import { placeTitle, type BankPlace } from './directory';
import { distanceKm } from './geo';
import type { Coordinates } from './types';

type PlaceRowProps = { place: BankPlace; origin: Coordinates | null };

export function PlaceRow({ place, origin }: PlaceRowProps) {
  const t = useTexts();
  const title = placeTitle(place) ?? t.noData;
  return (
    <View style={styles.row}>
      <AppIcon name={place.kind === 'atm' ? 'atm' : 'bank'} size={22} />
      <View style={styles.body}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="caption" muted>
          {t.placeKinds[place.kind]}
          {place.address ? ` · ${place.address}` : ''}
        </AppText>
        {origin ? (
          <AppText variant="label">{t.straightLine(`${formatNumber(distanceKm(origin, place), t, 1)} ${t.kilometres}`)}</AppText>
        ) : null}
      </View>
      <Button
        title=""
        icon="directions"
        variant="secondary"
        accessibilityLabel={t.directionsTo(title, t.placeKinds[place.kind])}
        onPress={() => openLink(directionsUrl(place))}
      />
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  body: { flex: 1, gap: spacing.xs },
}));
