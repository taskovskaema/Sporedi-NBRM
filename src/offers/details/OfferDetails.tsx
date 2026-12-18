import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Offer } from '@/api/types';
import { DepositCalculator } from '@/calculators/DepositCalculator';
import { OfferCalculator } from '@/calculators/OfferCalculator';
import { useOfferCalculations } from '@/calculators/OfferCalculationsProvider';
import { useCompare } from '@/compare/CompareProvider';
import { ExportSheet } from '@/comparisons/ExportSheet';
import { buildOfferExportTable, type OfferCalculationResult } from '@/comparisons/offerExport';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { SourceNote } from '@/components/SourceNote';
import { breakAfterHyphens, formatDataDate, formatMonths, formatOfferAmount, formatRate } from '@/format/format';
import { useTexts, type Texts } from '@/i18n/language';
import { openLink } from '@/navigation/openLink';
import { colors, fonts, themed, minTouchSize, radius, spacing, useLargeText } from '@/theme';

import { BankLogo } from '../BankLogo';
import { depositTerm, offerTitle } from '../labels';
import { useBankDirectory } from '../useBankDirectory';
import { bankOfferLink } from './bankLink';
import { Collapsible } from './Collapsible';
import { DetailsTopBar } from './DetailsTopBar';
import { InfoRow } from './InfoRow';
import { rateTypeQuotes } from './rateTypeQuotes';
import { TermInfo } from './TermInfo';

type Line = { label: string; value: string; quotes?: string[] };

const known = (value: string | null, t: Texts): string => value ?? t.noInformation;

const yesNoKnown = (value: boolean | null, t: Texts): string =>
  value === null ? t.noInformation : value ? t.yes : t.no;

function metrics(offer: Offer, t: Texts): Line[] {
  return offer.kind === 'loan'
    ? [
        { label: t.totalCostRate, value: formatRate(offer.totalCostRate, t) },
        { label: t.nominalRate, value: formatRate(offer.nominalRate, t) },
      ]
    : [
        { label: t.nominalRate, value: formatRate(offer.nominalRate, t) },
        { label: t.term, value: depositTerm(offer, t) },
      ];
}

function termRows(offer: Offer, t: Texts): Line[] {
  const rateType = { label: t.interestType, value: known(offer.rateType, t) };
  if (offer.kind === 'deposit') {
    return [
      { label: t.minDeposit, value: formatOfferAmount(offer.minAmount, offer.currency, t) },
      { label: t.currency, value: known(offer.currency, t) },
      rateType,
    ];
  }
  return [
    { label: t.maxAmount, value: formatOfferAmount(offer.maxAmount, offer.currency, t) },
    { label: t.maxTerm, value: formatMonths(offer.maxTermMonths, t) },
    { ...rateType, quotes: rateTypeQuotes(offer) },
  ];
}

function conditionRows(offer: Offer, t: Texts): Line[] {
  if (offer.kind === 'deposit') {
    return [{ label: t.depositKind, value: offerTitle(offer, t) }];
  }
  return [
    { label: t.incomeSource, value: known(offer.incomeSource, t) },
    { label: t.secured, value: yesNoKnown(offer.isSecured, t) },
    { label: t.currencyClause, value: yesNoKnown(offer.hasCurrencyClause, t) },
    { label: t.currency, value: known(offer.currency, t) },
  ];
}

type OfferDetailsProps = { offer: Offer; status: ReactNode };

export function OfferDetails({ offer, status }: OfferDetailsProps) {
  const t = useTexts();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const largeText = useLargeText();
  const { width } = useWindowDimensions();
  const { findBank } = useBankDirectory();
  const calculations = useOfferCalculations();
  const compare = useCompare();
  const [exportVisible, setExportVisible] = useState(false);
  const bank = findBank(offer.bankName);
  const bankLink = bankOfferLink(offer.url, bank);
  const inComparison = compare.isSelected(offer);
  const stackMetrics = largeText || width < 360;

  const appliedCalculation = (): OfferCalculationResult => {
    if (offer.kind === 'loan') {
      const result = calculations.applied(offer);
      return result ? { kind: 'loan', result } : null;
    }
    const result = calculations.appliedDeposit(offer);
    return result ? { kind: 'deposit', result } : null;
  };

  return (
    <View style={styles.fill}>
      <DetailsTopBar kind={offer.kind} offer={offer} onShare={() => setExportVisible(true)} />
      <Screen contentContainerStyle={styles.content}>
        {status}
        <View style={styles.header}>
          <BankLogo bankId={bank?.id} fallbackName={bank?.shortName ?? offer.bankName ?? t.noData} size="row" />
          <View style={styles.headerText}>
            <AppText variant="heading" color="navy" accessibilityRole="header">
              {offer.bankName ?? t.noData}
            </AppText>
            <AppText muted accessibilityLabel={offerTitle(offer, t)}>
              {breakAfterHyphens(offerTitle(offer, t))}
            </AppText>
          </View>
        </View>

        {offer.kind === 'loan' ? (
          <OfferCalculator key={offer.id} offer={offer} />
        ) : (
          <DepositCalculator key={offer.id} offer={offer} />
        )}

        <View>
          <AppText variant="heading" accessibilityRole="header">
            {t.financialTerms}
          </AppText>
          <View style={[styles.metrics, stackMetrics && styles.metricsStacked]}>
            {metrics(offer, t).map(({ label, value }, index) => (
              <View
                key={label}
                style={[styles.metric, index === 1 && !stackMetrics && styles.metricDivided]}>
                <TermInfo label={label} />
                <AppText variant="title" color="navy" style={styles.metricValue}>
                  {value}
                </AppText>
              </View>
            ))}
          </View>
          {termRows(offer, t).map(({ label, value, quotes }) => (
            <InfoRow key={label} label={label} value={value} quotes={quotes} />
          ))}
        </View>

        {offer.nominalRate === 0 ? (
          <AppText variant="caption" style={styles.notice}>
            {t.zeroRateNotice(formatRate(offer.nominalRate, t))}
          </AppText>
        ) : null}

        <View>
          <Collapsible title={offer.kind === 'loan' ? t.loanConditions : t.depositConditions}>
            <View>
              {conditionRows(offer, t).map(({ label, value }, index, rows) => (
                <InfoRow key={label} label={label} value={value} divider={index < rows.length - 1} />
              ))}
            </View>
          </Collapsible>
          <Collapsible title={t.moreInformation}>
            <AppText selectable>{offer.details ? t.quoted(offer.details) : t.noInformation}</AppText>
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
          </Collapsible>
        </View>

        <View style={styles.updated}>
          <AppIcon name="clock" size={18} />
          <AppText variant="caption" muted style={styles.updatedText}>
            {t.updatedOn(formatDataDate(offer.timestamp, t))}
          </AppText>
        </View>
        <SourceNote />
      </Screen>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.sm }]}>
        <Button
          title={inComparison ? t.inComparison : t.addToComparison}
          accessibilityLabel={inComparison ? t.inComparisonHint : t.addToComparison}
          icon={inComparison ? 'checkmark' : 'swap'}
          variant={inComparison ? 'secondary' : 'primary'}
          onPress={() => compare.toggle(offer)}
        />
        {bankLink ? (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={t.visitBankPage}
            onPress={() => openLink(bankLink)}
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
            <AppText variant="bodyStrong" color="navy" style={styles.linkText}>
              {t.visitBankPage}
            </AppText>
            <AppIcon name="openArrow" size={18} />
          </Pressable>
        ) : null}
      </View>

      <ExportSheet
        visible={exportVisible}
        title={t.exportOfferTitle}
        formats={['pdf']}
        table={() => buildOfferExportTable(offer, appliedCalculation(), t)}
        onClose={() => setExportVisible(false)}
      />
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.surface },
  content: { paddingBottom: spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headerText: { flex: 1, gap: spacing.xs },
  metrics: {
    flexDirection: 'row',
    gap: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  metricsStacked: { flexDirection: 'column', gap: spacing.sm },
  metric: { flex: 1 },
  metricDivided: {
    paddingLeft: spacing.lg,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: colors.goldOlive,
  },
  metricValue: { fontFamily: fonts.bold },
  notice: {
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  updated: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  updatedText: { flex: 1 },
  footer: {
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.goldOlive,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: minTouchSize,
  },
  linkText: { flexShrink: 1, textAlign: 'center' },
  pressed: { opacity: 0.6 },
}));
