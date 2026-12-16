import { openLink } from '@/navigation/openLink';

import { AppText } from './AppText';

const SOURCE_URL = 'https://sporedi.nbrm.mk/';

export function SourceNote() {
  return (
    <AppText
      variant="caption"
      color="link"
      accessibilityRole="link"
      onPress={() => openLink(SOURCE_URL)}>
      Извор: Народна банка, sporedi.nbrm.mk
    </AppText>
  );
}
