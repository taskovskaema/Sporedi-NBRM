import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { formatNumber, NO_DATA } from '@/format/format';
import { openLink } from '@/navigation/openLink';
import { colors, spacing } from '@/theme';

import { directionsUrl } from './directions';
import { kindLabels, placeTitle, type BankPlace } from './directory';
import { distanceKm } from './geo';
import type { Coordinates } from './types';

type PlaceRowProps = { place: BankPlace; origin: Coordinates | null };

const formatDistance = (kilometres: number) => `${formatNumber(kilometres, 1)} км`;

export function PlaceRow({ place, origin }: PlaceRowProps) {
  const title = placeTitle(place) ?? NO_DATA;
  return (
    <View style={styles.row}>
      <AppIcon name={place.kind === 'atm' ? 'atm' : 'bank'} size={22} />
      <View style={styles.body}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="caption" muted>
          {kindLabels[place.kind]}
          {place.address ? ` · ${place.address}` : ''}
        </AppText>
        {origin ? (
          <AppText variant="label">{formatDistance(distanceKm(origin, place))} воздушна линија</AppText>
        ) : null}
      </View>
      <Button
        title=""
        icon="directions"
        variant="secondary"
        accessibilityLabel={`Насоки до ${title}, ${kindLabels[place.kind]}`}
        onPress={() => openLink(directionsUrl(place))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  body: { flex: 1, gap: spacing.xs },
});
