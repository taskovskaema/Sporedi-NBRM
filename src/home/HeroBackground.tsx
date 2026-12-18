import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HERO_BOTTOM_COLOR, HERO_TOP_COLOR, heroCurve, heroOrnament } from './heroLayout';

const OVERSCROLL = 600;

export function HeroBackground() {
  const { width } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const { depth, radius } = heroCurve(width);

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants">
      <View style={styles.overscroll} />
      <View style={[StyleSheet.absoluteFill, styles.clip]}>
        <View
          style={[
            styles.curve,
            {
              left: width / 2 - radius,
              width: radius * 2,
              height: radius * 2,
              borderRadius: radius,
            },
          ]}
        />
        <View style={[StyleSheet.absoluteFill, { bottom: depth }]}>
          <Image
            source={require('../../assets/images/intro/background.jpg')}
            style={styles.fill}
            resizeMode="stretch"
            fadeDuration={0}
          />
        </View>
        <Image
          source={require('../../assets/images/home/hero-ornament.webp')}
          style={[styles.ornament, heroOrnament(width, top)]}
          fadeDuration={0}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overscroll: {
    position: 'absolute',
    top: -OVERSCROLL,
    left: 0,
    right: 0,
    height: OVERSCROLL,
    backgroundColor: HERO_TOP_COLOR,
  },
  clip: { overflow: 'hidden' },
  curve: { position: 'absolute', bottom: 0, backgroundColor: HERO_BOTTOM_COLOR },
  fill: { width: '100%', height: '100%' },
  ornament: { position: 'absolute' },
});
