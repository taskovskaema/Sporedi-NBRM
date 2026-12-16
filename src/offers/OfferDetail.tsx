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
  NO_DATA,
  NO_INFORMATION,
} from '@/format/format';
import { Term } from '@/glossary/Term';
import { openLink } from '@/navigation/openLink';
import { colors, radius, spacing } from '@/theme';

import { depositTerm, offerTitle, yesNo } from './labels';
import { useBankDirectory } from './useBankDirectory';

type DetailLine = { label: string; value: string };

function detailLines(offer: Offer): DetailLine[] {
  const rateType = { label: 'Тип на каматна стапка', value: offer.rateType ?? NO_DATA };
  const currency = { label: 'Валута', value: offer.currency ?? NO_DATA };
  if (offer.kind === 'deposit') {
    return [
      rateType,
      { label: 'Рок', value: depositTerm(offer) },
      {
        label: 'Минимален износ на депозит',
        value: formatOfferAmount(offer.minAmount, offer.currency),
      },
      currency,
    ];
  }
  return [
    { label: 'Стапка на вкупни трошоци (ГСТ)', value: formatRate(offer.totalCostRate) },
    rateType,
    { label: 'Максимален рок', value: formatMonths(offer.maxTermMonths) },
    { label: 'Најголем износ', value: formatOfferAmount(offer.maxAmount, offer.currency) },
    currency,
    { label: 'Валутна клаузула', value: yesNo(offer.hasCurrencyClause) },
    { label: 'Обезбеден', value: yesNo(offer.isSecured) },
    { label: 'Примања во', value: offer.incomeSource ?? NO_DATA },
  ];
}

type OfferDetailProps = { offer: Offer; status: ReactNode };

export function OfferDetail({ offer, status }: OfferDetailProps) {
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
          {offer.bankName ?? NO_DATA}
        </AppText>
        <Term variant="heading" color="white">
          {offerTitle(offer)}
        </Term>
        <AppText variant="display" color="gold">
          {formatRate(offer.nominalRate)}
        </AppText>
        <Term variant="label" color="white">
          Номинална каматна стапка
        </Term>
      </View>

      {canCalculate ? (
        <Button
          title="Пресметај"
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
        title="Анализа на понуда"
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

      {offer.nominalRate === 0 ? (
        <AppText variant="caption" style={styles.notice}>
          Институцијата објавила стапка {formatRate(offer.nominalRate)}. Проверете ги условите на
          нејзината страница.
        </AppText>
      ) : null}

      <View>
        {detailLines(offer).map(({ label, value }) => (
          <DetailRow key={label} label={label} value={value} />
        ))}
        <DetailRow label="Датум на податоците" value={formatDataDate(offer.timestamp)} />
      </View>

      <View style={styles.section}>
        <AppText variant="heading" accessibilityRole="header">
          Додатни информации
        </AppText>
        <AppText selectable>{offer.details ?? NO_INFORMATION}</AppText>
      </View>

      {offerUrl ? (
        <Button
          title="Страница на понудата кај банката"
          icon="openArrow"
          onPress={() => openLink(offerUrl)}
        />
      ) : (
        <AppText variant="caption">Линк до понудата: {NO_DATA}</AppText>
      )}
      {!offerUrl && bankWebsite ? (
        <Button
          title="Официјална страница на институцијата"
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
