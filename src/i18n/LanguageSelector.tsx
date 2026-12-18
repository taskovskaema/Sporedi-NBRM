import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Chip } from '@/components/Chip';
import { colors, minTouchSize, spacing } from '@/theme';

import { changeLanguage, languages, useLanguage, useTexts } from './language';

export function LanguageSelector() {
  const t = useTexts();
  const selected = useLanguage();
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t.language}: ${t.languageNames[selected]}`}
        onPress={() => setVisible(true)}
        style={styles.button}>
        <AppIcon name="language" size={18} color={colors.white} />
        <AppText variant="label" color="white">
          {t.languageCode}
        </AppText>
        <AppIcon name="chevronDown" size={18} color={colors.white} />
      </Pressable>
      <BottomSheet visible={visible} title={t.language} onClose={() => setVisible(false)}>
        {languages.map((language) => (
          <Chip
            key={language}
            label={t.languageNames[language]}
            selected={language === selected}
            onPress={() => {
              changeLanguage(language);
              setVisible(false);
            }}
          />
        ))}
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    flexShrink: 0,
    minWidth: minTouchSize,
    minHeight: minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
});
