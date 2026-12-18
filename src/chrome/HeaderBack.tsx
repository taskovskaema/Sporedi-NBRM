import { useNavigation } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { useTexts } from '@/i18n/language';
import { colors, minTouchSize } from '@/theme';

export function HeaderBack() {
  const t = useTexts();
  const navigation = useNavigation();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.back}
      onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('index' as never))}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <AppIcon name="back" size={24} color={colors.white} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: minTouchSize, height: minTouchSize, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },
  pressed: { opacity: 0.6 },
});
