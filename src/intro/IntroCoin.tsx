import { Image, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { COIN_GLINT, COIN_SIZE, coinAngle, exitEase, mix, progress } from './timeline';

const SHADOW_SCALE = 1.3;

type IntroCoinProps = { unit: number; time: SharedValue<number>; exit: SharedValue<number> };

export function IntroCoin({ unit, time, exit }: IntroCoinProps) {
  const size = COIN_SIZE * unit;
  const shadowSize = size * SHADOW_SCALE;

  const rolling = useAnimatedStyle(() => ({
    transform: [{ rotate: `${coinAngle(time.get()) * (1 - exitEase(exit.get()))}rad` }],
  }));
  const shadow = useAnimatedStyle(() => ({ opacity: 1 - exit.get() }));
  const glint = useAnimatedStyle(() => {
    const p = progress(time.get(), COIN_GLINT[0], COIN_GLINT[1]);
    return {
      opacity: p > 0 && p < 1 ? 1 : 0,
      transform: [{ translateX: mix(-size, size, p) }, { rotate: '18deg' }],
    };
  });

  return (
    <View style={[styles.box, { width: size, height: size, left: -size / 2, top: -size / 2 }]}>
      <Animated.View
        style={[
          styles.shadow,
          {
            width: shadowSize,
            height: shadowSize,
            left: (size - shadowSize) / 2 + 12 * unit,
            top: (size - shadowSize) / 2 + 20 * unit,
          },
          shadow,
        ]}>
        <Image
          source={require('../../assets/images/intro/shadow.png')}
          style={styles.fill}
          fadeDuration={0}
        />
      </Animated.View>
      <Animated.View style={[styles.fill, rolling]}>
        <Image source={require('../../assets/images/intro/coin.png')} style={styles.fill} fadeDuration={0} />
      </Animated.View>
      <View style={[styles.glintClip, { borderRadius: size / 2, margin: size * 0.1 }]}>
        <Animated.View style={[StyleSheet.absoluteFill, glint]}>
          <Image
            source={require('../../assets/images/intro/glint.png')}
            style={styles.glint}
            resizeMode="stretch"
            fadeDuration={0}
          />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute' },
  shadow: { position: 'absolute' },
  fill: { width: '100%', height: '100%' },
  glintClip: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  glint: { position: 'absolute', left: '22%', top: '-30%', width: '56%', height: '160%' },
});
