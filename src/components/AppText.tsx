import { Text, type TextProps } from 'react-native';

import { colors, mutedOpacity, typography, type ColorName, type TypographyVariant } from '@/theme';

export type AppTextProps = TextProps & {
  variant?: TypographyVariant;
  color?: ColorName;
  muted?: boolean;
};

export function AppText({ variant = 'body', color = 'text', muted, style, ...rest }: AppTextProps) {
  return (
    <Text
      {...rest}
      style={[
        typography[variant],
        { color: colors[color] },
        muted ? { opacity: mutedOpacity } : null,
        style,
      ]}
    />
  );
}
