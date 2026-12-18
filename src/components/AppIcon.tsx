import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Platform, StyleSheet, useWindowDimensions, View, type ColorValue } from 'react-native';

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
  budget: { ios: 'chart.pie', android: 'pie_chart', web: 'pie_chart' },
  wallet: { ios: 'wallet.pass', android: 'account_balance_wallet', web: 'account_balance_wallet' },
  cart: { ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' },
  card: { ios: 'creditcard', android: 'credit_card', web: 'credit_card' },
  piggy: { ios: 'banknote', android: 'savings', web: 'savings' },
  arrowForward: { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' },
  add: { ios: 'plus', android: 'add', web: 'add' },
  remove: { ios: 'trash', android: 'delete', web: 'delete' },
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
  language: { ios: 'globe', android: 'language', web: 'language' },
  appearance: { ios: 'circle.lefthalf.filled', android: 'contrast', web: 'contrast' },
  chevronDown: { ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  filter: { ios: 'line.3.horizontal.decrease', android: 'tune', web: 'tune' },
  ascending: { ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' },
  descending: { ios: 'arrow.down', android: 'arrow_downward', web: 'arrow_downward' },
  fixedRate: { ios: 'lock', android: 'lock', web: 'lock' },
  insurance: { ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' },
  swap: { ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' },
  calendar: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
  fees: { ios: 'doc.plaintext', android: 'receipt_long', web: 'receipt_long' },
  myLocation: { ios: 'location', android: 'my_location', web: 'my_location' },
  list: { ios: 'list.bullet', android: 'list', web: 'list' },
  directions: { ios: 'arrow.triangle.turn.up.right.diamond', android: 'directions', web: 'directions' },
  atm: { ios: 'creditcard', android: 'local_atm', web: 'local_atm' },
  checked: { ios: 'checkmark.square.fill', android: 'check_box', web: 'check_box' },
  unchecked: { ios: 'square', android: 'check_box_outline_blank', web: 'check_box_outline_blank' },
  warning: { ios: 'exclamationmark.circle', android: 'error', web: 'error' },
  heart: { ios: 'heart', android: 'favorite_border', web: 'favorite_border' },
  heartFilled: { ios: 'heart.fill', android: 'favorite', web: 'favorite' },
  chevronLeft: { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' },
  restart: { ios: 'arrow.counterclockwise', android: 'restart_alt', web: 'restart_alt' },
  guide: { ios: 'questionmark.circle', android: 'help', web: 'help' },
  back: { ios: 'chevron.backward', android: 'arrow_back', web: 'arrow_back' },
  checkmark: { ios: 'checkmark', android: 'check', web: 'check' },
  share: { ios: 'square.and.arrow.up', android: 'share', web: 'share' },
  download: { ios: 'arrow.down.to.line', android: 'download', web: 'download' },
  bookmark: { ios: 'bookmark', android: 'bookmark_border', web: 'bookmark_border' },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  info: { ios: 'info.circle', android: 'info', web: 'info' },
  clock: { ios: 'clock', android: 'schedule', web: 'schedule' },
  chevronUp: { ios: 'chevron.up', android: 'keyboard_arrow_up', web: 'keyboard_arrow_up' },
} as const satisfies Record<string, PlatformSymbol>;

export type IconName = keyof typeof symbols;

type AppIconProps = {
  name: IconName;
  size?: number;
  color?: ColorValue;
};

export function AppIcon({ name, size = 24, color = colors.navy }: AppIconProps) {
  const { fontScale } = useWindowDimensions();
  const glyphSize = Platform.OS === 'android' ? size / fontScale : size;
  return (
    <View style={[styles.box, { width: size, height: size }]}>
      <SymbolView
        name={symbols[name]}
        size={glyphSize}
        tintColor={color}
        style={styles.glyph}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  glyph: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
});
