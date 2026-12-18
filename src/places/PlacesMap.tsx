import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { colors, themed, minTouchSize, radius } from '@/theme';

import { placeTitle, type BankPlace } from './directory';
import { clusterPlaces, regionAround, type PlaceCluster, type Region } from './geo';
import type { Coordinates } from './types';

const SMALLEST_SPLIT_DELTA = 0.004;

type PlacesMapProps = {
  places: readonly BankPlace[];
  initialRegion: Region;
  focus: readonly Coordinates[];
  showsUser: boolean;
  onSelect: (ids: readonly string[]) => void;
};

type PlaceMarkerProps = { cluster: PlaceCluster<BankPlace>; onPress: () => void };

function PlaceMarker({ cluster, onPress }: PlaceMarkerProps) {
  const t = useTexts();
  const { places, latitude, longitude } = cluster;
  const [first] = places;
  if (!first) {
    return null;
  }
  const isGroup = places.length > 1;
  return (
    <Marker
      coordinate={{ latitude, longitude }}
      anchor={{ x: 0.5, y: 0.5 }}
      accessibilityLabel={
        isGroup
          ? t.placeCount(places.length)
          : `${placeTitle(first) ?? ''} ${t.placeKinds[first.kind]}`
      }
      onPress={onPress}>
      <View style={styles.touchArea}>
        {isGroup ? (
          <View style={styles.group}>
            <AppText variant="label" color="white" allowFontScaling={false}>
              {places.length}
            </AppText>
          </View>
        ) : (
          <View style={[styles.single, first.kind === 'atm' ? styles.atm : styles.bank]} />
        )}
      </View>
    </Marker>
  );
}

export function PlacesMap(props: PlacesMapProps) {
  const { places, initialRegion, focus, showsUser, onSelect } = props;
  const map = useRef<MapView>(null);
  const [region, setRegion] = useState(initialRegion);

  useEffect(() => {
    const target = regionAround(focus);
    if (target) {
      map.current?.animateToRegion(target);
    }
  }, [focus]);

  const openCluster = (cluster: PlaceCluster<BankPlace>) => {
    const target = regionAround(cluster.places);
    if (cluster.places.length > 1 && target && region.longitudeDelta > SMALLEST_SPLIT_DELTA) {
      const closer = region.longitudeDelta / 3;
      map.current?.animateToRegion({
        latitude: target.latitude,
        longitude: target.longitude,
        latitudeDelta: Math.min(target.latitudeDelta, closer),
        longitudeDelta: Math.min(target.longitudeDelta, closer),
      });
      return;
    }
    onSelect(cluster.places.map(({ id }) => id));
  };

  return (
    <MapView
      ref={map}
      style={styles.map}
      initialRegion={initialRegion}
      showsUserLocation={showsUser}
      showsMyLocationButton={false}
      toolbarEnabled={false}
      onRegionChangeComplete={setRegion}>
      {clusterPlaces(places, region).map((cluster) => (
        <PlaceMarker key={cluster.id} cluster={cluster} onPress={() => openCluster(cluster)} />
      ))}
    </MapView>
  );
}

const styles = themed(() => StyleSheet.create({
  map: { flex: 1 },
  touchArea: {
    width: minTouchSize,
    height: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  group: {
    minWidth: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.gold,
    backgroundColor: colors.primary,
  },
  single: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    borderWidth: 3,
    borderColor: colors.white,
  },
  atm: { backgroundColor: colors.gold },
  bank: { backgroundColor: colors.primary },
}));
