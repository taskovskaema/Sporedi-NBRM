import { colors } from '@/theme';

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function contrast(first: string, second: string): number {
  const [high, low] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (high! + 0.05) / (low! + 0.05);
}

describe('colour contrast meets WCAG AA for text', () => {
  it.each([
    [colors.text, colors.white],
    [colors.text, colors.bgLight],
    [colors.navy, colors.white],
    [colors.navy, colors.bgLight],
    [colors.link, colors.white],
    [colors.white, colors.navy],
    [colors.white, colors.navyDeep],
    [colors.gold, colors.navyDeep],
  ])('%s on %s', (foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });
});
