import { Image, StyleSheet, View } from 'react-native';

const SIZE = 34;

export function HeaderEmblem() {
  return (
    <View style={styles.box} accessible={false} importantForAccessibility="no-hide-descendants">
      <Image source={require('../../assets/images/intro/coin.png')} style={styles.coin} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginRight: 16 },
  coin: { width: SIZE, height: SIZE },
});
