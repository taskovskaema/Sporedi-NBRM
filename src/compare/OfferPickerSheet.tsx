import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import type { Offer } from '@/api/types';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { formatDataDate, formatMonths, formatRate } from '@/format/format';
import { useTexts, type Texts } from '@/i18n/language';
import { BankLogo } from '@/offers/BankLogo';
import { cardTitle, depositTerm } from '@/offers/labels';
import { useBankDirectory } from '@/offers/useBankDirectory';
import { savedBankName, savedOfKind } from '@/saved/saved';
import { useSaved } from '@/saved/SavedProvider';
import { SaveToggle } from '@/saved/SaveToggle';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

import { countByBank, matchesCategory, type CompareCategory } from './categories';
import { resolveCompared, type SlotConflict } from './selection';

type OfferPickerSheetProps = {
  kind: Offer['kind'];
  category: CompareCategory;
  offers: readonly Offer[];
  conflictOf: (offer: Offer) => SlotConflict | null;
  onChoose: (offer: Offer) => void;
  onClose: () => void;
};

export function OfferPickerSheet(props: OfferPickerSheetProps) {
  const { kind, category, offers, conflictOf, onChoose, onClose } = props;
  const t = useTexts();
  const [bankName, setBankName] = useState<string | null>(null);
  const isSaved = category.type === 'saved';
  const title = isSaved ? t.savedOffers : (bankName ?? t.chooseBank);

  return (
    <BottomSheet visible title={title} onClose={onClose}>
      {isSaved ? (
        <SavedList kind={kind} offers={offers} conflictOf={conflictOf} onChoose={onChoose} />
      ) : bankName === null ? (
        <BankList offers={offers.filter((offer) => matchesCategory(offer, category))} onOpen={setBankName} />
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            onPress={() => setBankName(null)}
            style={styles.back}>
            <AppIcon name="chevronLeft" size={22} />
            <AppText variant="label" color="navy">
              {t.backToBanks}
            </AppText>
          </Pressable>
          <OfferList
            offers={offers.filter(
              (offer) => offer.bankName === bankName && matchesCategory(offer, category),
            )}
            conflictOf={conflictOf}
            onChoose={onChoose}
            showBank={false}
          />
        </>
      )}
    </BottomSheet>
  );
}

function BankList({ offers, onOpen }: { offers: readonly Offer[]; onOpen: (bankName: string) => void }) {
  const t = useTexts();
  const { banks } = useBankDirectory();
  const [query, setQuery] = useState('');
  const counts = countByBank(offers);
  const needle = query.trim().toLocaleLowerCase('mk');
  const shown = banks.filter(
    ({ name, shortName, isActive }) =>
      isActive &&
      (needle === '' ||
        name.toLocaleLowerCase('mk').includes(needle) ||
        shortName.toLocaleLowerCase('mk').includes(needle)),
  );

  return (
    <View style={styles.list}>
      <View style={styles.searchBox}>
        <AppIcon name="search" size={20} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t.searchBank}
          placeholderTextColor={colors.text}
          accessibilityLabel={t.searchBank}
          style={styles.search}
        />
      </View>
      {shown.length === 0 ? (
        <AppText muted>{t.noBankFound}</AppText>
      ) : (
        shown.map((bank) => {
          const count = counts.get(bank.name) ?? 0;
          return (
            <Pressable
              key={bank.id}
              accessibilityRole="button"
              accessibilityState={{ disabled: count === 0 }}
              accessibilityLabel={`${bank.name}, ${t.bankOfferCount(count)}`}
              disabled={count === 0}
              onPress={() => onOpen(bank.name)}
              style={({ pressed }) => [
                styles.bankRow,
                count === 0 && styles.disabled,
                pressed && styles.pressed,
              ]}>
              <BankLogo bankId={bank.id} fallbackName={bank.shortName} size="row" />
              <View style={styles.grow}>
                <AppText variant="bodyStrong">{bank.name}</AppText>
                <AppText variant="caption" muted>
                  {t.bankOfferCount(count)}
                </AppText>
              </View>
              <AppIcon name="chevronRight" size={22} />
            </Pressable>
          );
        })
      )}
    </View>
  );
}

type OfferListProps = {
  offers: readonly Offer[];
  conflictOf: (offer: Offer) => SlotConflict | null;
  onChoose: (offer: Offer) => void;
  showBank: boolean;
};

function OfferList({ offers, conflictOf, onChoose, showBank }: OfferListProps) {
  const t = useTexts();
  if (offers.length === 0) {
    return <AppText muted>{t.noOffersInCategory}</AppText>;
  }
  return (
    <View style={styles.list}>
      {offers.map((offer) => (
        <OfferRow
          key={offer.id}
          offer={offer}
          conflict={conflictOf(offer)}
          onChoose={() => onChoose(offer)}
          showBank={showBank}
        />
      ))}
    </View>
  );
}

function offerStats(offer: Offer, t: Texts) {
  return offer.kind === 'loan'
    ? [
        { label: t.nominalRateCard, value: formatRate(offer.nominalRate, t) },
        { label: t.totalCostRate, value: formatRate(offer.totalCostRate, t) },
        { label: t.maxTerm, value: formatMonths(offer.maxTermMonths, t) },
      ]
    : [
        { label: t.nominalRateCard, value: formatRate(offer.nominalRate, t) },
        { label: t.currency, value: offer.currency ?? t.noData },
        { label: t.term, value: depositTerm(offer, t) },
      ];
}

type OfferRowProps = {
  offer: Offer;
  conflict: SlotConflict | null;
  onChoose: () => void;
  showBank: boolean;
};

function OfferRow({ offer, conflict, onChoose, showBank }: OfferRowProps) {
  const t = useTexts();
  const heading = showBank
    ? (offer.bankName ?? t.noData)
    : `${offer.rateType ?? t.noData} · ${offer.currency ?? t.noData}`;
  const detail =
    conflict === 'sameOffer'
      ? t.alreadyChosen
      : conflict === 'otherKind'
        ? t.comparisonOtherKind
        : showBank
          ? cardTitle(offer, t)
          : t.dataFrom(formatDataDate(offer.timestamp, t));
  const stats = offerStats(offer, t);

  return (
    <View style={styles.offerRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: conflict !== null }}
        accessibilityLabel={[heading, detail, ...stats.map(({ label, value }) => `${label}: ${value}`)].join(', ')}
        disabled={conflict !== null}
        onPress={onChoose}
        style={({ pressed }) => [styles.grow, conflict !== null && styles.disabled, pressed && styles.pressed]}>
        <AppText variant="bodyStrong">{heading}</AppText>
        <AppText variant="caption" muted>
          {detail}
        </AppText>
        <View style={styles.stats}>
          {stats.map(({ label, value }) => (
            <View key={label} style={styles.stat}>
              <AppText variant="caption" muted>
                {label}
              </AppText>
              <AppText variant="bodyStrong" color="navy">
                {value}
              </AppText>
            </View>
          ))}
        </View>
      </Pressable>
      <SaveToggle offer={offer} />
    </View>
  );
}

type SavedListProps = {
  kind: Offer['kind'];
  offers: readonly Offer[];
  conflictOf: (offer: Offer) => SlotConflict | null;
  onChoose: (offer: Offer) => void;
};

function SavedList({ kind, offers, conflictOf, onChoose }: SavedListProps) {
  const t = useTexts();
  const { saved, remove } = useSaved();
  const resolved = resolveCompared(savedOfKind(saved, kind), offers);

  return (
    <View style={styles.list}>
      {resolved.map(({ entry, offer }) =>
        offer ? (
          <OfferRow
            key={`${entry.kind}-${entry.id}`}
            offer={offer}
            conflict={conflictOf(offer)}
            onChoose={() => onChoose(offer)}
            showBank
          />
        ) : (
          <View key={`${entry.kind}-${entry.id}`} style={styles.goneRow}>
            <AppText variant="bodyStrong">{savedBankName(entry) ?? t.noData}</AppText>
            <AppText variant="caption">{t.savedOfferGone}</AppText>
            <Button title={t.removeIt} variant="secondary" onPress={() => remove(entry)} />
          </View>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: minTouchSize,
    alignSelf: 'flex-start',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.bgLight,
  },
  search: {
    ...typography.body,
    lineHeight: undefined,
    flex: 1,
    minHeight: minTouchSize,
    color: colors.text,
  },
  bankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: minTouchSize,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  grow: { flex: 1, gap: 2 },
  offerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  stats: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, rowGap: spacing.xs, marginTop: spacing.sm },
  stat: { flexGrow: 1, flexBasis: 80, gap: 2 },
  goneRow: {
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.7 },
});
