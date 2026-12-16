import { Alert, Linking } from 'react-native';

import { getTexts } from '@/i18n/language';

export async function openLink(url: string): Promise<void> {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert(getTexts().linkFailed, url);
  }
}
