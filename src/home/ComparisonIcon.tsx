import { Image, StyleSheet } from 'react-native';

const RATIO = 256 / 220;

type ComparisonIconProps = { size?: number };

export function ComparisonIcon({ size = 44 }: ComparisonIconProps) {
  return (
    <Image
      source={require('../../assets/images/home/comparison-icon.png')}
      style={[styles.icon, { width: size, height: size * RATIO }]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}

const styles = StyleSheet.create({ icon: { resizeMode: 'contain' } });
