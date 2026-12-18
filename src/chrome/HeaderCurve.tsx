import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { HERO_TOP_COLOR } from '@/home/heroLayout';
import { colors, themed } from '@/theme';

const DEPTH = 18;

export function HeaderCurve() {
  const { width } = useWindowDimensions();
  const radius = (width * width) / (8 * DEPTH) + DEPTH / 2;
  return (
    <View style={styles.clip} pointerEvents="none" importantForAccessibility="no-hide-descendants">
      <View
        style={[
          styles.curve,
          { left: width / 2 - radius, width: radius * 2, height: radius * 2, borderRadius: radius },
        ]}
      />
    </View>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    clip: { height: DEPTH, overflow: 'hidden', backgroundColor: colors.page },
    curve: { position: 'absolute', bottom: 0, backgroundColor: HERO_TOP_COLOR },
  }),
);
