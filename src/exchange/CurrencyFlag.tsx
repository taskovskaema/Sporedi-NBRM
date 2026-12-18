import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, themed } from '@/theme';

import { flagOf } from './flags';

const SIZE = 28;

export function CurrencyFlag({ code }: { code: string }) {
  const flag = flagOf(code);
  return (
    <View
      style={[styles.circle, flag === null && styles.neutral]}
      accessible={false}
      importantForAccessibility="no-hide-descendants">
      <Text
        allowFontScaling={false}
        style={flag === null ? styles.code : styles.flag}
        numberOfLines={1}>
        {flag ?? code}
      </Text>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  neutral: { backgroundColor: colors.bgLight, borderWidth: 1, borderColor: colors.border },
  flag: { fontSize: 22, lineHeight: SIZE },
  code: { fontFamily: fonts.semiBold, fontSize: 8, color: colors.navy },
}));
