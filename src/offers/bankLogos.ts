import type { ImageSourcePropType } from 'react-native';

const logos: Readonly<Record<number, ImageSourcePropType>> = {
  1: require('../../assets/banks/1.png'),
  2: require('../../assets/banks/2.png'),
  3: require('../../assets/banks/3.png'),
  22: require('../../assets/banks/22.png'),
  23: require('../../assets/banks/23.png'),
  26: require('../../assets/banks/26.png'),
  32: require('../../assets/banks/32.png'),
  34: require('../../assets/banks/34.png'),
  35: require('../../assets/banks/35.png'),
  40: require('../../assets/banks/40.png'),
  43: require('../../assets/banks/43.png'),
  44: require('../../assets/banks/44.png'),
  45: require('../../assets/banks/45.png'),
};

export const bankLogoOf = (bankId: number | undefined): ImageSourcePropType | null =>
  bankId === undefined ? null : (logos[bankId] ?? null);
