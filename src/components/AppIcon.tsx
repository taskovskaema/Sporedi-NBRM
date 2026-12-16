import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

import { colors } from '@/theme';

type PlatformSymbol = Extract<SymbolViewProps['name'], object>;

const symbols = {
  home: { ios: 'house', android: 'home', web: 'home' },
  loans: { ios: 'percent', android: 'percent', web: 'percent' },
  deposits: { ios: 'banknote', android: 'savings', web: 'savings' },
  compare: { ios: 'arrow.left.arrow.right', android: 'compare_arrows', web: 'compare_arrows' },
  more: { ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' },
  bank: { ios: 'building.columns', android: 'account_balance', web: 'account_balance' },
  chart: { ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' },
  coins: { ios: 'cylinder.split.1x2', android: 'database', web: 'database' },
  calculator: { ios: 'plus.forwardslash.minus', android: 'calculate', web: 'calculate' },
  savings: { ios: 'chart.line.uptrend.xyaxis', android: 'trending_up', web: 'trending_up' },
  analysis: { ios: 'doc.text', android: 'description', web: 'description' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  reverse: { ios: 'arrow.uturn.backward', android: 'manage_search', web: 'manage_search' },
  exchange: { ios: 'dollarsign.arrow.circlepath', android: 'currency_exchange', web: 'currency_exchange' },
  map: { ios: 'map', android: 'map', web: 'map' },
  education: { ios: 'book', android: 'menu_book', web: 'menu_book' },
  openArrow: { ios: 'arrow.up.right', android: 'arrow_outward', web: 'arrow_outward' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  offline: { ios: 'wifi.slash', android: 'wifi_off', web: 'wifi_off' },
  updated: { ios: 'checkmark.circle', android: 'update', web: 'update' },
} as const satisfies Record<string, PlatformSymbol>;

export type IconName = keyof typeof symbols;

type AppIconProps = {
  name: IconName;
  size?: number;
  color?: ColorValue;
};

export function AppIcon({ name, size = 24, color = colors.navy }: AppIconProps) {
  return <SymbolView name={symbols[name]} size={size} tintColor={color} />;
}
