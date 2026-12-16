import { focusManager } from '@tanstack/react-query';
import { AppState } from 'react-native';

export function refreshOnForeground(): () => void {
  const subscription = AppState.addEventListener('change', (state) => {
    focusManager.setFocused(state === 'active');
  });
  return () => subscription.remove();
}
