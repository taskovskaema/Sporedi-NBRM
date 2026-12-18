import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { useTexts } from '@/i18n/language';
import { colors, themed, minTouchSize, spacing } from '@/theme';

import { CurrencyFlag } from './CurrencyFlag';
import type { ExchangeRate } from './types';

type CurrencySheetProps = {
  visible: boolean;
  currencies: readonly ExchangeRate[];
  selected: string;
  onSelect: (code: string) => void;
  onClose: () => void;
};

export function CurrencySheet(props: CurrencySheetProps) {
  const t = useTexts();
  const { visible, currencies, selected, onSelect, onClose } = props;
  return (
    <BottomSheet visible={visible} title={t.chooseCurrency} onClose={onClose}>
      <View>
        {currencies.map(({ code, name }) => (
          <Pressable
            key={code}
            accessibilityRole="button"
            accessibilityState={{ selected: code === selected }}
            accessibilityLabel={`${code}, ${name ?? ''}`}
            onPress={() => {
              onSelect(code);
              onClose();
            }}
            style={[styles.row, code === selected && styles.selected]}>
            <CurrencyFlag code={code} />
            <AppText variant="bodyStrong" style={styles.code}>
              {code}
            </AppText>
            <AppText style={styles.name}>{name ?? ''}</AppText>
          </Pressable>
        ))}
      </View>
    </BottomSheet>
  );
}

const styles = themed(() => StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  selected: { backgroundColor: colors.bgLight },
  code: { minWidth: 48 },
  name: { flexShrink: 1 },
}));
