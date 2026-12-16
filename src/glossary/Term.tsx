import { use } from 'react';
import { StyleSheet } from 'react-native';

import { AppText, type AppTextProps } from '@/components/AppText';

import { GlossaryContext } from './glossaryContext';
import { findTerm } from './terms';

type TermProps = Omit<AppTextProps, 'children' | 'onPress'> & { children: string };

export function Term({ children, style, ...rest }: TermProps) {
  const openEntry = use(GlossaryContext);
  const entry = findTerm(children);

  if (openEntry === null || !entry) {
    return (
      <AppText {...rest} style={style}>
        {children}
      </AppText>
    );
  }
  return (
    <AppText
      {...rest}
      accessibilityRole="button"
      accessibilityLabel={children}
      accessibilityHint="Отвора објаснување на поимот"
      onPress={() => openEntry(entry)}
      suppressHighlighting
      style={[style, styles.term]}>
      {children}
    </AppText>
  );
}

const styles = StyleSheet.create({
  term: { textDecorationLine: 'underline', textDecorationStyle: 'dotted' },
});
