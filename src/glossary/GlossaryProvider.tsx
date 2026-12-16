import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { LinkRow } from '@/components/LinkRow';
import { useTexts } from '@/i18n/language';
import { openLink } from '@/navigation/openLink';

import { GlossaryContext } from './glossaryContext';
import { brochures, type GlossaryEntry } from './terms';

export function GlossaryProvider({ children }: { children: ReactNode }) {
  const t = useTexts();
  const [entry, setEntry] = useState<GlossaryEntry | null>(null);
  const [visible, setVisible] = useState(false);

  const open = (next: GlossaryEntry) => {
    setEntry(next);
    setVisible(true);
  };

  return (
    <GlossaryContext value={open}>
      {children}
      <BottomSheet visible={visible} title={entry?.term ?? ''} onClose={() => setVisible(false)}>
        <AppText selectable>{entry?.explanation}</AppText>
        {t.explanationsLanguage ? (
          <AppText variant="caption" muted>
            {t.explanationsLanguage}
          </AppText>
        ) : null}
        <View>
          <AppText variant="label">{t.sourceEducation}</AppText>
          {entry?.sources.map(({ brochure, page }) => (
            <LinkRow
              key={`${brochure}-${page}`}
              title={t.brochurePage(brochures[brochure].title, page)}
              icon="education"
              onPress={() => openLink(`${brochures[brochure].url}#page=${page}`)}
            />
          ))}
        </View>
      </BottomSheet>
    </GlossaryContext>
  );
}
