import { useState } from 'react';
import { Image, StyleSheet, View, type TextLayoutEvent } from 'react-native';

import { useTexts } from '@/i18n/language';
import { LanguageSelector } from '@/i18n/LanguageSelector';
import { colors, fonts, themed, minTouchSize, spacing } from '@/theme';

import { AppText } from './AppText';

const LOGO_HEIGHT = 44;
const LOGO_ASPECT_RATIO = 662 / 140;
const EMBLEM_WIDTH = 40;
const NAME_MAX_LINES = 2;
const NAME_FONT_SIZE = 14;
const NAME_MIN_FONT_SIZE = 12;
const NAME_FONT_STEP = 0.5;

function BankName({ name }: { name: string }) {
  const [fontSize, setFontSize] = useState(NAME_FONT_SIZE);

  const fit = ({ nativeEvent }: TextLayoutEvent) => {
    if (nativeEvent.lines.length > NAME_MAX_LINES && fontSize > NAME_MIN_FONT_SIZE) {
      setFontSize(Math.max(NAME_MIN_FONT_SIZE, fontSize - NAME_FONT_STEP));
    }
  };

  return (
    <AppText
      color="navy"
      accessibilityRole="header"
      onTextLayout={fit}
      style={[styles.name, { fontSize, lineHeight: Math.round(fontSize * 1.3) }]}>
      {name}
    </AppText>
  );
}

export function BankHeader() {
  const t = useTexts();
  return (
    <View style={styles.header}>
      <View style={styles.emblem} accessible={false} importantForAccessibility="no-hide-descendants">
        <Image
          source={require('../../assets/images/nbrm-logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>
      <BankName key={t.bankName} name={t.bankName} />
      <LanguageSelector />
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  header: {
    minHeight: minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gold,
  },
  emblem: { width: EMBLEM_WIDTH, height: LOGO_HEIGHT, overflow: 'hidden' },
  logo: { width: LOGO_HEIGHT * LOGO_ASPECT_RATIO, height: LOGO_HEIGHT },
  name: { flex: 1, fontFamily: fonts.semiBold },
}));
