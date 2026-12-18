import { Fragment } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { Offer } from '@/api/types';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { breakAfterHyphens } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { BankLogo } from '@/offers/BankLogo';
import { cardTitle } from '@/offers/labels';
import { useBankDirectory } from '@/offers/useBankDirectory';
import { colors, themed, radius, spacing } from '@/theme';

export type SlotView =
  | { state: 'empty' }
  | { state: 'offer'; offer: Offer }
  | { state: 'gone'; bankName: string | null };

type CompareSlotsProps = {
  slots: readonly SlotView[];
  onPick: (slot: number) => void;
  onRemove: (slot: number) => void;
};

const CIRCLE = 76;
const MIN_SLOT_WIDTH = 130;
const LARGE_TEXT_SCALE = 1.3;

export function CompareSlots({ slots, onPick, onRemove }: CompareSlotsProps) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = fontScale >= LARGE_TEXT_SCALE || width / slots.length < MIN_SLOT_WIDTH;
  return (
    <View style={stacked ? styles.column : styles.row}>
      {slots.map((slot, index) => (
        <Fragment key={index}>
          {index > 0 ? <Versus stacked={stacked} /> : null}
          <Slot
            slot={slot}
            position={index + 1}
            stacked={stacked}
            onPick={() => onPick(index)}
            onRemove={() => onRemove(index)}
          />
        </Fragment>
      ))}
    </View>
  );
}

function Versus({ stacked }: { stacked: boolean }) {
  const t = useTexts();
  return (
    <View
      style={stacked ? styles.versusStacked : styles.versus}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <AppText variant="caption" muted>
        {t.versus}
      </AppText>
    </View>
  );
}

type SlotProps = {
  slot: SlotView;
  position: number;
  stacked: boolean;
  onPick: () => void;
  onRemove: () => void;
};

function Slot({ slot, position, stacked, onPick, onRemove }: SlotProps) {
  const t = useTexts();
  const { findBank } = useBankDirectory();

  if (slot.state === 'empty') {
    return (
      <View style={stacked ? styles.slotStacked : styles.slot}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.chooseOfferSlot(position)}
          onPress={onPick}
          style={({ pressed }) => [styles.circle, styles.empty, pressed && styles.pressed]}>
          <AppIcon name="add" size={32} />
        </Pressable>
        <AppText
          variant="bodyStrong"
          style={stacked ? styles.grow : styles.centered}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants">
          {t.chooseOffer}
        </AppText>
      </View>
    );
  }

  const bankName = slot.state === 'offer' ? slot.offer.bankName : slot.bankName;
  const bank = findBank(bankName);
  const name = bankName ?? t.noData;
  const description = slot.state === 'offer' ? cardTitle(slot.offer, t) : t.savedOfferGone;

  return (
    <View style={stacked ? styles.slotStacked : styles.slot}>
      <View style={styles.circleWrap}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${name}, ${description}`}
          accessibilityHint={t.changeSlot}
          onPress={onPick}
          style={({ pressed }) => pressed && styles.pressed}>
          {slot.state === 'offer' ? (
            <BankLogo bankId={bank?.id} fallbackName={bank?.shortName ?? name} size="slot" />
          ) : (
            <View style={[styles.circle, styles.gone]}>
              <AppIcon name="warning" size={28} />
            </View>
          )}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.removeOffer(position, name)}
          onPress={onRemove}
          hitSlop={spacing.sm}
          style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
          <AppIcon name="close" size={16} />
        </Pressable>
      </View>
      <View style={stacked ? styles.textStacked : styles.text}>
        <AppText variant="bodyStrong" style={stacked ? null : styles.centered}>
          {name}
        </AppText>
        <AppText variant="caption" muted style={stacked ? null : styles.centered}>
          {breakAfterHyphens(description)}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t.changeSlot}: ${name}`}
          onPress={onPick}
          hitSlop={spacing.sm}>
          <AppText variant="label" color="link">
            {t.changeSlot}
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: spacing.md },
  column: { gap: spacing.xs, paddingVertical: spacing.md },
  versus: { height: CIRCLE, justifyContent: 'center', paddingHorizontal: spacing.xs },
  versusStacked: { width: CIRCLE, alignItems: 'center' },
  slot: { flex: 1, alignItems: 'center', gap: spacing.xs, minWidth: 0 },
  slotStacked: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { alignSelf: 'stretch', alignItems: 'center', gap: spacing.xs },
  textStacked: { flex: 1, alignItems: 'flex-start', gap: spacing.xs },
  grow: { flex: 1 },
  circleWrap: { width: CIRCLE, height: CIRCLE, marginBottom: spacing.xs },
  circle: {
    width: CIRCLE,
    height: CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  empty: {
    marginBottom: spacing.xs,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.navyAlt,
    backgroundColor: colors.bgLight,
  },
  gone: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgLight },
  remove: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.white,
    backgroundColor: colors.border,
  },
  pressed: { opacity: 0.7 },
  centered: { textAlign: 'center' },
}));
