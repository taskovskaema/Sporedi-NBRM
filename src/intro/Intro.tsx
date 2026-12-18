import { useEffect, useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { HERO_BOTTOM_COLOR, HERO_TOP_COLOR, heroCurve, heroOrnament } from '@/home/heroLayout';
import { useTexts } from '@/i18n/language';

import { GoldDust } from './GoldDust';
import { IntroCoin } from './IntroCoin';
import { useIntro } from './IntroProvider';
import { IntroTitle, TITLE_FRAME } from './IntroTitle';
import {
  COIN_REST_X,
  COIN_SIZE,
  coinX,
  EXIT_SECONDS,
  EXIT_START,
  exitEase,
  LOCKUP_OFFSET_Y,
  mix,
  ORNAMENT_IN,
  ORNAMENT_SETTLE,
  progress,
  smooth,
  STAGE_WIDTH,
} from './timeline';

const SCREEN_RISE = 56;
const MAX_STAGE_RATIO = 0.62;
const HANDOVER_START = 0.55;

const ORNAMENT = { width: 1080, height: 700, x: 40, y: -400 } as const;

const EMBLEM_COIN = { height: 133 / 140, centerX: 64 / 140, centerY: 69.5 / 140 } as const;
const COIN_HEIGHT = COIN_SIZE * 0.926;

type IntroProps = { children: ReactNode; onReady: () => void };

export function Intro({ children, onReady }: IntroProps) {
  const t = useTexts();
  const { active, emblem, heroBottom, finish } = useIntro();
  const reducedMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [backgroundShown, setBackgroundShown] = useState(false);

  const time = useSharedValue(0);
  const exit = useSharedValue(0);

  const unit = Math.min(width, height * MAX_STAGE_RATIO) / STAGE_WIDTH;
  const stageLeft = (width - STAGE_WIDTH * unit) / 2;
  const restX = stageLeft + COIN_REST_X * unit;
  const restY = height / 2 + LOCKUP_OFFSET_Y * unit;

  const { depth: curve, radius: curveRadius } = heroCurve(width);
  const lift = height + curve - (heroBottom ?? 0);
  const staysAsHero = heroBottom !== null;

  const arch = {
    left: stageLeft + ORNAMENT.x * unit,
    top: height / 2 + ORNAMENT.y * unit,
    width: ORNAMENT.width * unit,
    height: ORNAMENT.height * unit,
  };
  const heroArch = heroOrnament(width, insets.top);
  const archShiftX = heroArch.left + heroArch.width / 2 - (arch.left + arch.width / 2);
  const archShiftY = staysAsHero ? heroArch.top + heroArch.height / 2 - (arch.top + arch.height / 2) : -lift;
  const archScale = staysAsHero ? heroArch.width / arch.width : 1;

  const landing = emblem && {
    x: emblem.x + emblem.height * EMBLEM_COIN.centerX,
    y: emblem.y + emblem.height * EMBLEM_COIN.centerY,
    scale: (emblem.height * EMBLEM_COIN.height) / (COIN_HEIGHT * unit),
  };
  const landingX = landing ? landing.x : restX;
  const landingY = landing ? landing.y : -COIN_SIZE * unit;
  const landingScale = landing ? landing.scale : 1;

  useEffect(() => {
    if (reducedMotion) {
      finish();
      onReady();
    }
  }, [reducedMotion, finish, onReady]);

  const leave = (delaySeconds: number) => {
    exit.set(
      withDelay(
        delaySeconds * 1000,
        withTiming(1, { duration: EXIT_SECONDS * 1000, easing: Easing.linear }, (finished) => {
          if (finished) {
            scheduleOnRN(finish);
          }
        }),
      ),
    );
  };

  const start = () => {
    if (backgroundShown) {
      return;
    }
    setBackgroundShown(true);
    onReady();
    time.set(
      withTiming(EXIT_START + EXIT_SECONDS, {
        duration: (EXIT_START + EXIT_SECONDS) * 1000,
        easing: Easing.linear,
      }),
    );
    leave(EXIT_START);
  };

  const skip = () => {
    if (backgroundShown && exit.get() === 0) {
      leave(0);
    }
  };

  const screen = useAnimatedStyle(() => {
    const started = exit.get() > 0;
    const p = progress(exit.get(), 0, HANDOVER_START);
    return { transform: [{ translateY: started ? SCREEN_RISE * (1 - exitEase(p)) : 0 }] };
  });
  const curtain = useAnimatedStyle(() => ({
    opacity: staysAsHero ? 1 - smooth(progress(exit.get(), HANDOVER_START, 1)) : 1,
    transform: [{ translateY: -lift * exitEase(exit.get()) }],
  }));
  const edge = useAnimatedStyle(() => ({ opacity: exit.get() > 0 ? 1 : 0 }));
  const background = useAnimatedStyle(() => ({ opacity: smooth(progress(time.get(), 0, 0.6)) }));
  const ornament = useAnimatedStyle(() => {
    const settled = 1 - (1 - progress(time.get(), ORNAMENT_SETTLE[0], ORNAMENT_SETTLE[1])) ** 3;
    const p = exitEase(exit.get());
    const handedOver = staysAsHero ? smooth(progress(exit.get(), HANDOVER_START, 1)) : 0;
    return {
      opacity: smooth(progress(time.get(), ORNAMENT_IN[0], ORNAMENT_IN[1])) * (1 - handedOver),
      transform: [
        { translateX: staysAsHero ? archShiftX * p : 0 },
        { translateY: archShiftY * p },
        { scale: mix(1.14, 1, settled) * mix(1, archScale, p) },
      ],
    };
  });
  const lockup = useAnimatedStyle(() => {
    const p = exitEase(exit.get());
    return {
      transform: [
        { translateX: mix(restX, landingX, p) },
        { translateY: mix(restY, landingY, p) },
        { scale: mix(1, landingScale, p) },
      ],
    };
  });
  const title = useAnimatedStyle(() => ({ opacity: 1 - smooth(progress(exit.get(), 0.08, 0.5)) }));
  const coin = useAnimatedStyle(() => ({
    transform: [{ translateX: (coinX(time.get()) - COIN_REST_X) * unit * (1 - exitEase(exit.get())) }],
  }));

  return (
    <View style={styles.root}>
      <Animated.View
        style={[styles.root, screen]}
        importantForAccessibility={active ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={active}>
        {children}
      </Animated.View>

      {active && !reducedMotion ? (
        <Pressable
          style={styles.overlay}
          onPress={skip}
          accessibilityRole="image"
          accessibilityLabel={t.bankName}
          accessibilityViewIsModal>
          <Animated.View style={[StyleSheet.absoluteFill, styles.curtain, curtain]}>
            <Animated.View
              style={[
                styles.curve,
                {
                  left: width / 2 - curveRadius,
                  top: height + curve - curveRadius * 2,
                  width: curveRadius * 2,
                  height: curveRadius * 2,
                  borderRadius: curveRadius,
                },
                edge,
              ]}
            />
            <Animated.View style={[StyleSheet.absoluteFill, background]}>
              <Image
                source={require('../../assets/images/intro/background.jpg')}
                style={styles.fill}
                resizeMode="stretch"
                fadeDuration={0}
                onLoadEnd={start}
              />
            </Animated.View>
          </Animated.View>

          <Animated.View style={[styles.ornament, arch, ornament]}>
            <Image
              source={require('../../assets/images/intro/ornament.webp')}
              style={styles.fill}
              fadeDuration={0}
            />
          </Animated.View>

          <Animated.View style={[styles.origin, lockup]}>
            <Animated.View
              style={[
                styles.title,
                { left: (TITLE_FRAME.x - COIN_REST_X) * unit, top: TITLE_FRAME.y * unit },
                title,
              ]}>
              <IntroTitle unit={unit} time={time} />
            </Animated.View>
            <Animated.View style={[styles.title, { left: -COIN_REST_X * unit, top: 0 }, title]}>
              <GoldDust unit={unit} time={time} />
            </Animated.View>
            <Animated.View style={[styles.origin, coin]}>
              <IntroCoin unit={unit} time={time} exit={exit} />
            </Animated.View>
          </Animated.View>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  curtain: { backgroundColor: HERO_TOP_COLOR },
  curve: { position: 'absolute', backgroundColor: HERO_BOTTOM_COLOR },
  fill: { width: '100%', height: '100%' },
  ornament: { position: 'absolute' },
  origin: { position: 'absolute', left: 0, top: 0, width: 0, height: 0 },
  title: { position: 'absolute' },
});
