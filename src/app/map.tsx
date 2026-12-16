import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBanks } from '@/api/hooks';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { MessageView } from '@/components/MessageView';
import { Screen } from '@/components/Screen';
import { openLink } from '@/navigation/openLink';
import { assignBanks, emptyPlaceFilters, filterPlaces, listBankNames } from '@/places/directory';
import { regionAround, sortByDistance } from '@/places/geo';
import { LocationNotice } from '@/places/LocationNotice';
import { isMapAvailable } from '@/places/mapAvailability';
import { PlaceFilterSheet } from '@/places/PlaceFilterSheet';
import { PlaceRow } from '@/places/PlaceRow';
import { PlacesMap } from '@/places/PlacesMap';
import type { Coordinates } from '@/places/types';
import { usePlaces } from '@/places/usePlaces';
import { useUserLocation } from '@/places/useUserLocation';
import { colors, spacing } from '@/theme';

const NEAREST_COUNT = 5;
const ATTRIBUTION_URL = 'https://www.openstreetmap.org/copyright';

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const { data, isPending, refetch } = usePlaces();
  const { data: banks } = useBanks();
  const { status, position, locate } = useUserLocation();
  const [filters, setFilters] = useState(emptyPlaceFilters);
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [showsList, setShowsList] = useState(!isMapAvailable);
  const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);
  const [focus, setFocus] = useState<readonly Coordinates[]>([]);

  const places = useMemo(() => assignBanks(data ?? [], banks ?? []), [data, banks]);
  const visiblePlaces = useMemo(() => filterPlaces(places, filters), [places, filters]);
  const ordered = useMemo(
    () => (position ? sortByDistance(visiblePlaces, position) : visiblePlaces),
    [visiblePlaces, position],
  );
  const region = useMemo(() => regionAround(places), [places]);
  const selected = ordered.filter(({ id }) => selectedIds.includes(id));
  const filterCount = filters.banks.length + (filters.kind === null ? 0 : 1);

  const findNearest = async () => {
    const found = await locate();
    if (found) {
      const nearest = sortByDistance(visiblePlaces, found).slice(0, NEAREST_COUNT);
      setSelectedIds(nearest.map(({ id }) => id));
      setFocus([found, ...nearest]);
    }
  };

  if (!region) {
    return (
      <Screen>
        {isPending ? (
          <>
            <AppText>Се вчитуваат локациите. Првото вчитување може да трае до една минута.</AppText>
            <LoadingSkeleton />
          </>
        ) : (
          <LoadError onRetry={refetch} />
        )}
      </Screen>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.controls}>
        <Button
          title={filterCount > 0 ? `Филтри (${filterCount})` : 'Филтри'}
          icon="filter"
          variant="secondary"
          onPress={() => setFiltersVisible(true)}
        />
        {isMapAvailable ? (
          <Button
            title={showsList ? 'Мапа' : 'Листа'}
            icon={showsList ? 'map' : 'list'}
            variant="secondary"
            onPress={() => setShowsList(!showsList)}
          />
        ) : null}
        <View style={styles.nearest}>
          <Button
            title={status === 'searching' ? 'Се бара локацијата' : 'Најблиску до мене'}
            icon="myLocation"
            disabled={status === 'searching'}
            onPress={findNearest}
          />
        </View>
      </View>
      <View style={styles.notice}>
        <LocationNotice status={status} />
      </View>

      {showsList ? (
        <FlatList
          style={styles.fill}
          contentContainerStyle={styles.listContent}
          data={ordered}
          keyExtractor={({ id }) => id}
          ListEmptyComponent={<MessageView icon="search" title="Нема локации за избраните филтри" />}
          renderItem={({ item }) => <PlaceRow place={item} origin={position} />}
        />
      ) : (
        <View style={styles.fill}>
          <PlacesMap
            places={visiblePlaces}
            initialRegion={region}
            focus={focus}
            showsUser={status === 'found'}
            onSelect={setSelectedIds}
          />
          {selected.length > 0 ? (
            <FlatList
              style={styles.selection}
              contentContainerStyle={styles.listContent}
              data={selected}
              keyExtractor={({ id }) => id}
              ListHeaderComponent={
                <Button
                  title="Затвори"
                  icon="close"
                  variant="secondary"
                  onPress={() => setSelectedIds([])}
                />
              }
              renderItem={({ item }) => <PlaceRow place={item} origin={position} />}
            />
          ) : null}
        </View>
      )}

      <View style={[styles.attribution, { paddingBottom: insets.bottom + spacing.sm }]}>
        <AppText variant="caption">
          Локации: {visiblePlaces.length}. Податоците може да се нецелосни.{' '}
          <AppText
            variant="caption"
            color="link"
            accessibilityRole="link"
            onPress={() => openLink(ATTRIBUTION_URL)}>
            © OpenStreetMap contributors
          </AppText>
        </AppText>
      </View>

      <PlaceFilterSheet
        visible={filtersVisible}
        filters={filters}
        bankNames={listBankNames(places)}
        resultCount={visiblePlaces.length}
        onChange={setFilters}
        onClose={() => setFiltersVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  fill: { flex: 1 },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  nearest: { flexGrow: 1 },
  notice: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  selection: { flexGrow: 0, maxHeight: '50%', paddingTop: spacing.sm },
  attribution: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.gold,
  },
});
