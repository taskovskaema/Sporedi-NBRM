export const colors = {
  navy: '#0D3D73',
  navyDeep: '#012452',
  navyAlt: '#04387B',
  text: '#1A2342',
  gold: '#D1AC66',
  goldOlive: '#AEA35F',
  link: '#1E6EDF',
  bgLight: '#F0F4FA',
  border: '#EBEFF5',
  white: '#FFFFFF',
} as const;

export type ColorName = keyof typeof colors;
