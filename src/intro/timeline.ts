export const STAGE_WIDTH = 1080;
export const COIN_SIZE = 257;
export const COIN_RADIUS = 113;
export const COIN_REST_X = 181;
export const LOCKUP_OFFSET_Y = 219;

const COIN_START_X = -130;
const COIN_TURN_X = 1095;
const ROLL_START = 0.5;
const ROLL_END = 2.1;
const BACK_START = 2.15;
const BACK_END = 3.25;

export const ORNAMENT_IN = [0.05, 0.95] as const;
export const ORNAMENT_SETTLE = [0, 1.9] as const;
export const COIN_GLINT = [3.25, 3.85] as const;
export const TITLE_SHINE = [3.35, 4.15] as const;
export const EXIT_START = 4.1;
export const EXIT_SECONDS = 1.05;

export function progress(time: number, start: number, end: number): number {
  'worklet';
  return Math.min(1, Math.max(0, (time - start) / (end - start)));
}

export function smooth(p: number): number {
  'worklet';
  return p * p * (3 - 2 * p);
}

export function mix(from: number, to: number, p: number): number {
  'worklet';
  return from + (to - from) * p;
}

export function exitEase(p: number): number {
  'worklet';
  const eased = p * p * p * (p * (p * 6 - 15) + 10);
  const settled = 1 - (1 - p) ** 3;
  return mix(eased, settled, p * 0.6);
}

export function coinX(time: number): number {
  'worklet';
  if (time < BACK_START) {
    const p = progress(time, ROLL_START, ROLL_END);
    return mix(COIN_START_X, COIN_TURN_X, 1.5 * p - 0.5 * p * p * p);
  }
  return mix(COIN_TURN_X, COIN_REST_X, smooth(progress(time, BACK_START, BACK_END)));
}

export function coinAngle(time: number): number {
  'worklet';
  return (coinX(time) - COIN_REST_X) / COIN_RADIUS;
}

export function revealTime(x: number): number {
  let before = ROLL_START;
  let after = ROLL_END;
  for (let step = 0; step < 24; step += 1) {
    const middle = (before + after) / 2;
    if (coinX(middle) < x) {
      before = middle;
    } else {
      after = middle;
    }
  }
  return after;
}
