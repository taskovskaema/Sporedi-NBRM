import { Image, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius, spacing } from '@/theme';

import { bankLogoOf } from './bankLogos';

type BankLogoProps = {
  bankId: number | undefined;
  fallbackName: string;
};

export function BankLogo({ bankId, fallbackName }: BankLogoProps) {
  const logo = bankLogoOf(bankId);
  return (
    <View
      style={styles.box}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {logo ? (
        <Image source={logo} style={styles.image} resizeMode="contain" />
      ) : (
        <View style={styles.circle}>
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

const styles = StyleSheet.create({
  box: {
    width: 76,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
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
  name: { textAlign: 'center' },
});
