import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, themed } from '@/theme';

import { HeaderCurve } from './HeaderCurve';

type ScreenFrameProps = { children: ReactNode; curve: boolean };

export function ScreenFrame({ children, curve }: ScreenFrameProps) {
  return (
    <View style={styles.fill}>
      {curve ? <HeaderCurve /> : null}
      <View style={styles.fill}>{children}</View>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({ fill: { flex: 1, backgroundColor: colors.page } }));
