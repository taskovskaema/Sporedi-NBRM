import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Offer } from '@/api/types';
import { CompareToggle } from '@/compare/CompareToggle';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DetailRow } from '@/components/DetailRow';
import { Screen } from '@/components/Screen';
import { SourceNote } from '@/components/SourceNote';
import {
  formatDataDate,
  formatMonths,
  formatOfferAmount,
  formatRate,
} from '@/format/format';
import { Term } from '@/glossary/Term';
import { useTexts, type Texts } from '@/i18n/language';
import { SaveToggle } from '@/saved/SaveToggle';
import { openLink } from '@/navigation/openLink';
import { colors, radius, spacing } from '@/theme';

import { depositTerm, offerTitle, yesNo } from './labels';
import { useBankDirectory } from './useBankDirectory';

type DetailLine = { label: string; value: string };

function detailLines(offer: Offer, t: Texts): DetailLine[] {
  const rateType = { label: t.rateType, value: offer.rateType ?? t.noData };
  const currency = { label: t.currency, value: offer.currency ?? t.noData };
  if (offer.kind === 'deposit') {
    return [
      rateType,
      { label: t.term, value: depositTerm(offer, t) },
      {
        label: t.minDeposit,
        value: formatOfferAmount(offer.minAmount, offer.currency, t),
      },
      currency,
    ];
  }
  return [
    { label: t.totalCostRate, value: formatRate(offer.totalCostRate, t) },
    rateType,
    { label: t.maxTerm, value: formatMonths(offer.maxTermMonths, t) },
    { label: t.maxAmount, value: formatOfferAmount(offer.maxAmount, offer.currency, t) },
    currency,
    { label: t.currencyClause, value: yesNo(offer.hasCurrencyClause, t) },
    { label: t.secured, value: yesNo(offer.isSecured, t) },
    { label: t.incomeSource, value: offer.incomeSource ?? t.noData },
  ];
}

type OfferDetailProps = { offer: Offer; status: ReactNode };

export function OfferDetail({ offer, status }: OfferDetailProps) {
  const t = useTexts();
  const router = useRouter();
  const { findBank } = useBankDirectory();
  const canCalculate = offer.kind === 'loan' || !offer.isSightDeposit;
  const bankWebsite = findBank(offer.bankName)?.websiteUrl ?? null;
  const offerUrl = offer.url;

  return (
    <Screen>
      {status}
      <View style={styles.hero}>
        <AppText variant="label" color="white">
          {offer.bankName ?? t.noData}
        </AppText>
        <Term variant="heading" color="white">
          {offerTitle(offer, t)}
        </Term>
        <AppText variant="display" color="gold">
          {formatRate(offer.nominalRate, t)}
        </AppText>
        <Term variant="label" color="white">
          {t.nominalRate}
        </Term>
      </View>

      {canCalculate ? (
        <Button
          title={t.calculate}
          icon="calculator"
          onPress={() =>
            router.push({
              pathname: offer.kind === 'loan' ? '/loan-calculator' : '/savings-calculator',
              params: { offerId: String(offer.id) },
            })
          }
        />
      ) : null}

      <Button
        title={t.offerAnalysis}
        icon="analysis"
        variant="secondary"
        onPress={() =>
          router.push({
            pathname: '/offer-analysis',
            params: { kind: offer.kind, offerId: String(offer.id) },
          })
        }
      />
      <CompareToggle offer={offer} />
      <SaveToggle offer={offer} withLabel />

      {offer.nominalRate === 0 ? (
        <AppText variant="caption" style={styles.notice}>
          {t.zeroRateNotice(formatRate(offer.nominalRate, t))}
        </AppText>
      ) : null}

      <View>
        {detailLines(offer, t).map(({ label, value }) => (
          <DetailRow key={label} label={label} value={value} />
        ))}
        <DetailRow label={t.dataDate} value={formatDataDate(offer.timestamp, t)} />
      </View>

      <View style={styles.section}>
        <AppText variant="heading" accessibilityRole="header">
          {t.details}
        </AppText>
        <AppText selectable>{offer.details ?? t.noInformation}</AppText>
      </View>

      {offerUrl ? (
        <Button
          title={t.offerPage}
          icon="openArrow"
          onPress={() => openLink(offerUrl)}
        />
      ) : (
        <AppText variant="caption">{t.offerLinkMissing}</AppText>
      )}
      {!offerUrl && bankWebsite ? (
        <Button
          title={t.institutionPage}
          icon="openArrow"
          onPress={() => openLink(bankWebsite)}
        />
      ) : null}

      <SourceNote />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.navyDeep,
  },
  notice: {
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  section: { gap: spacing.sm },
});
