import { use } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { LinkRow } from '@/components/LinkRow';
import { Screen } from '@/components/Screen';
import { GlossaryContext } from '@/glossary/glossaryContext';
import { brochures, glossary } from '@/glossary/terms';
import { useTexts } from '@/i18n/language';
import { openLink } from '@/navigation/openLink';

const MATERIALS_PAGE = 'https://www.nbrm.mk/edukativni_materijali.nspx';

export default function EducationScreen() {
  const t = useTexts();
  const openEntry = use(GlossaryContext);

  return (
    <Screen>
      <AppText>
        {t.educationIntro}
      </AppText>
      {t.explanationsLanguage ? <AppText muted>{t.explanationsLanguage}</AppText> : null}
      <View>
        <AppText variant="heading" accessibilityRole="header">
          {t.glossaryTerms}
        </AppText>
        {glossary.map((entry) => (
          <LinkRow
            key={entry.id}
            title={entry.term}
            icon="education"
            onPress={() => openEntry?.(entry)}
          />
        ))}
      </View>
      <View>
        <AppText variant="heading" accessibilityRole="header">
          {t.brochures}
        </AppText>
        {Object.values(brochures).map(({ title, url }) => (
          <LinkRow key={url} title={title} icon="analysis" onPress={() => openLink(url)} />
        ))}
        <LinkRow
          title={t.allMaterials}
          icon="openArrow"
          onPress={() => openLink(MATERIALS_PAGE)}
        />
      </View>
    </Screen>
  );
}
