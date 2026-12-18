import { use } from 'react';
import { StyleSheet } from 'react-native';

import { AppText, type AppTextProps } from '@/components/AppText';
import { breakAfterHyphens } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { colors, fonts, themed } from '@/theme';

import { GlossaryContext } from './glossaryContext';
import { findTerm } from './terms';

type TermProps = Omit<AppTextProps, 'children' | 'onPress'> & { children: string };

export function Term({ children, style, ...rest }: TermProps) {
  const t = useTexts();
  const openEntry = use(GlossaryContext);
  const entry = findTerm(children);
  const shown = breakAfterHyphens(children);

  if (openEntry === null || !entry) {
    return (
      <AppText accessibilityLabel={shown === children ? undefined : children} {...rest} style={style}>
        {shown}
      </AppText>
    );
  }
  return (
    <AppText
      {...rest}
      accessibilityRole="button"
      accessibilityLabel={children}
      accessibilityHint={t.explainTermHint}
      onPress={() => openEntry(entry)}
      suppressHighlighting
      style={style}>
      {shown}
      <AppText style={styles.mark}>*</AppText>
    </AppText>
  );
}

const styles = themed(() => StyleSheet.create({
  mark: { color: colors.navy, fontFamily: fonts.bold },
}));
