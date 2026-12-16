import { useTexts } from '@/i18n/language';
import { openLink } from '@/navigation/openLink';

import { AppText } from './AppText';

const SOURCE_URL = 'https://sporedi.nbrm.mk/';

export function SourceNote() {
  const t = useTexts();
  return (
    <AppText
      variant="caption"
      color="link"
      accessibilityRole="link"
      onPress={() => openLink(SOURCE_URL)}>
      {t.sourceComparison}
    </AppText>
  );
}
