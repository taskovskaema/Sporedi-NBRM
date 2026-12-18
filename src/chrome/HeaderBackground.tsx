import { Image, StyleSheet, View } from 'react-native';

import { HERO_TOP_COLOR } from '@/home/heroLayout';

export function HeaderBackground() {
  return (
    <View style={styles.fill} pointerEvents="none" importantForAccessibility="no-hide-descendants">
      <Image
        source={require('../../assets/images/home/hero-ornament.webp')}
        style={styles.ornament}
        resizeMode="cover"
        fadeDuration={0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill, overflow: 'hidden', backgroundColor: HERO_TOP_COLOR },
  ornament: { position: 'absolute', right: -40, top: -10, width: 260, height: 170, opacity: 0.35 },
});
