import { Alert, Linking } from 'react-native';

export async function openLink(url: string): Promise<void> {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Линкот не може да се отвори', url);
  }
}
