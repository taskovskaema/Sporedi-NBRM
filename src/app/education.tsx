import { use } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { LinkRow } from '@/components/LinkRow';
import { Screen } from '@/components/Screen';
import { GlossaryContext } from '@/glossary/glossaryContext';
import { brochures, glossary } from '@/glossary/terms';
import { openLink } from '@/navigation/openLink';

const MATERIALS_PAGE = 'https://www.nbrm.mk/edukativni_materijali.nspx';

export default function EducationScreen() {
  const openEntry = use(GlossaryContext);

  return (
    <Screen>
      <AppText>
        Објаснувања на поимите од едукативните материјали на Народната банка. Поимите со точкаста
        линија може да ги допрете на екраните.
      </AppText>
      <View>
        <AppText variant="heading" accessibilityRole="header">
          Поими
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
          Брошури на Народната банка
        </AppText>
        {Object.values(brochures).map(({ title, url }) => (
          <LinkRow key={url} title={title} icon="analysis" onPress={() => openLink(url)} />
        ))}
        <LinkRow
          title="Сите едукативни материјали"
          icon="openArrow"
          onPress={() => openLink(MATERIALS_PAGE)}
        />
      </View>
    </Screen>
  );
}
