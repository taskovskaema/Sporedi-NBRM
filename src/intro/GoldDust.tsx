import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { mix, revealTime } from './timeline';

const SPECK_COUNT = 28;

function scatter(index: number, salt: number): number {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const specks = Array.from({ length: SPECK_COUNT }, (_, index) => {
  const x = mix(40, 1060, scatter(index, 1));
  return {
    bornAt: revealTime(x),
    x: x - 40,
    y: (scatter(index, 2) - 0.5) * 170,
    driftX: -30 - 60 * scatter(index, 3),
    driftY: -20 - 70 * scatter(index, 4),
    life: 0.5 + 0.8 * scatter(index, 5),
    size: 4 + 5 * scatter(index, 6),
  };
});

type SpeckProps = { speck: (typeof specks)[number]; unit: number; time: SharedValue<number> };

function Speck({ speck, unit, time }: SpeckProps) {
  const moving = useAnimatedStyle(() => {
    const age = time.get() - speck.bornAt;
    const visible = age > 0 && age < speck.life;
    return {
      opacity: visible ? 0.9 * (1 - age / speck.life) : 0,
      transform: [
        { translateX: (speck.x + speck.driftX * age) * unit },
        { translateY: (speck.y + speck.driftY * age + 60 * age * age) * unit },
      ],
    };
  });
  const size = speck.size * unit;
  return (
    <Animated.View style={[styles.speck, { width: size, height: size, borderRadius: size / 2 }, moving]} />
  );
}

export function GoldDust({ unit, time }: { unit: number; time: SharedValue<number> }) {
  return (
    <View>
      {specks.map((speck, index) => (
        <Speck key={index} speck={speck} unit={unit} time={time} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  speck: { position: 'absolute', backgroundColor: '#E8C06A' },
});
