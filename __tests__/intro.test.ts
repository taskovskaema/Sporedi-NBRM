import {
  COIN_REST_X,
  coinAngle,
  coinX,
  EXIT_START,
  exitEase,
  revealTime,
} from '@/intro/timeline';

describe('intro timeline', () => {
  it('rests the coin upright before the title when the screen opens', () => {
    expect(coinX(EXIT_START)).toBeCloseTo(COIN_REST_X);
    expect(coinAngle(EXIT_START)).toBeCloseTo(0);
  });

  it('uncovers the title from left to right, when the coin is over each part', () => {
    const times = [320, 500, 700, 900, 1000].map(revealTime);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(coinX(revealTime(700))).toBeCloseTo(700, 0);
  });

  it('moves steadily from the intro to the screen, without going back', () => {
    const steps = Array.from({ length: 101 }, (_, index) => exitEase(index / 100));
    expect(steps[0]).toBe(0);
    expect(steps[100]).toBeCloseTo(1);
    steps.slice(1).forEach((value, index) => expect(value).toBeGreaterThanOrEqual(steps[index]!));
  });
});
