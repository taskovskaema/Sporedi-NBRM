import { Image, PixelRatio, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { mix, progress, revealTime, smooth, TITLE_SHINE } from './timeline';

export const TITLE_FRAME = { x: 312, y: -110, width: 700, height: 230 } as const;

const SLICE_COUNT = 28;
const SLICE_WIDTH = TITLE_FRAME.width / SLICE_COUNT;
const FRESH_GOLD = '#F6CB70';
const SHINE_WIDTH = 70;

const source = require('../../assets/images/intro/title.png');

type SliceProps = { index: number; unit: number; time: SharedValue<number> };

function TitleSlice({ index, unit, time }: SliceProps) {
  const left = PixelRatio.roundToNearestPixel(index * SLICE_WIDTH * unit);
  const right = PixelRatio.roundToNearestPixel((index + 1) * SLICE_WIDTH * unit);
  const center = TITLE_FRAME.x + (index + 0.5) * SLICE_WIDTH;
  const shownAt = revealTime(center);

  const shown = useAnimatedStyle(() => ({ opacity: time.get() >= shownAt ? 1 : 0 }));
  const gold = useAnimatedStyle(() => {
    const fresh = 1 - smooth(progress(time.get(), shownAt + 0.1, shownAt + 0.65));
    const shine = progress(time.get(), TITLE_SHINE[0], TITLE_SHINE[1]);
    const distance = (center - mix(170, 1180, shine)) / SHINE_WIDTH;
    return { opacity: Math.max(fresh, 0.75 * Math.exp(-distance * distance)) };
  });

  const image = {
    position: 'absolute' as const,
    left: -left,
    width: TITLE_FRAME.width * unit,
    height: TITLE_FRAME.height * unit,
  };
  return (
    <Animated.View style={[styles.slice, { left, width: right - left }, shown]}>
      <Image source={source} style={image} fadeDuration={0} />
      <Animated.View style={[StyleSheet.absoluteFill, gold]}>
        <Image source={source} style={[image, { tintColor: FRESH_GOLD }]} fadeDuration={0} />
      </Animated.View>
    </Animated.View>
  );
}

export function IntroTitle({ unit, time }: { unit: number; time: SharedValue<number> }) {
  return (
    <View style={{ width: TITLE_FRAME.width * unit, height: TITLE_FRAME.height * unit }}>
      {Array.from({ length: SLICE_COUNT }, (_, index) => (
        <TitleSlice key={index} index={index} unit={unit} time={time} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  slice: { position: 'absolute', top: 0, bottom: 0, overflow: 'hidden' },
});
