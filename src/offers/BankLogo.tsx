import { Image, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, themed, radius, spacing } from '@/theme';

import { bankLogoOf } from './bankLogos';

type BankLogoProps = {
  bankId: number | undefined;
  fallbackName: string;
  size?: 'card' | 'slot' | 'row';
};

const circleSizes = { slot: 76, row: 44 } as const;

export function BankLogo({ bankId, fallbackName, size = 'card' }: BankLogoProps) {
  const logo = bankLogoOf(bankId);
  const diameter = size === 'card' ? null : circleSizes[size];
  const boxStyle =
    diameter === null
      ? styles.box
      : [styles.round, { width: diameter, height: diameter }];
  const imageStyle =
    diameter === null
      ? styles.image
      : { width: diameter * 0.68, height: diameter * 0.5 };

  return (
    <View
      style={boxStyle}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {logo ? (
        <Image source={logo} style={imageStyle} resizeMode="contain" />
      ) : (
        <View style={diameter === null ? styles.circle : styles.fill}>
          <AppText
            variant="cellStrong"
            color="navy"
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            allowFontScaling={false}
            style={styles.name}>
            {fallbackName}
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  box: {
    width: 76,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  image: { width: 64, height: 44 },
  circle: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgLight,
  },
  fill: {
    alignSelf: 'stretch',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
    backgroundColor: colors.bgLight,
  },
  name: { textAlign: 'center' },
}));
