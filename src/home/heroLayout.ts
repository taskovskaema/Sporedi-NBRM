const CURVE = 0.12;
const ORNAMENT_WIDTH = 1.28;
const ORNAMENT_LEFT = -0.12;
const ORNAMENT_TOP = 48;
const ORNAMENT_RATIO = 700 / 1080;

export const HERO_TOP_COLOR = '#012452';
export const HERO_BOTTOM_COLOR = '#012F6B';

export function heroCurve(width: number): { depth: number; radius: number } {
  const depth = width * CURVE;
  return { depth, radius: (width * width) / (8 * depth) + depth / 2 };
}

export function heroOrnament(width: number, topInset: number) {
  return {
    left: width * ORNAMENT_LEFT,
    top: topInset + ORNAMENT_TOP,
    width: width * ORNAMENT_WIDTH,
    height: width * ORNAMENT_WIDTH * ORNAMENT_RATIO,
  };
}
