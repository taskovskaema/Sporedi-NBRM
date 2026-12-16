import type { TextStyle } from 'react-native';

export const fonts = {
  regular: 'Montserrat_400Regular',
  medium: 'Montserrat_500Medium',
  semiBold: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
} as const;

export const typography = {
  display: { fontFamily: fonts.bold, fontSize: 36, lineHeight: 44 },
  title: { fontFamily: fonts.semiBold, fontSize: 24, lineHeight: 32 },
  heading: { fontFamily: fonts.semiBold, fontSize: 18, lineHeight: 26 },
  bodyStrong: { fontFamily: fonts.semiBold, fontSize: 15, lineHeight: 22 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  cellStrong: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18 },
  cell: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17 },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
