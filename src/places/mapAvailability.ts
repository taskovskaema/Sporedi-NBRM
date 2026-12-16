import { isRunningInExpoGo } from 'expo';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const isMapAvailable =
  Platform.OS === 'ios' ||
  isRunningInExpoGo() ||
  Constants.expoConfig?.extra?.hasGoogleMaps === true;
