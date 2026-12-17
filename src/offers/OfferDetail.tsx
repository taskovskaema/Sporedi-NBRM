import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Offer } from '@/api/types';
import { OfferCalculator } from '@/calculators/OfferCalculator';
import { useOfferCalculations } from '@/calculators/OfferCalculationsProvider';
import { CompareToggle } from '@/compare/CompareToggle';
import { ExportSheet } from '@/comparisons/ExportSheet';
import { buildOfferExportTable } from '@/comparisons/offerExport';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DetailRow } from '@/components/DetailRow';
import { Screen } from '@/components/Screen';
import { SourceNote } from '@/components/SourceNote';
import { formatDataDate, formatRate } from '@/format/format';
import { Term } from '@/glossary/Term';
import { useTexts } from '@/i18n/language';
import { SaveToggle } from '@/saved/SaveToggle';
import { openLink } from '@/navigation/openLink';
import { colors, radius, spacing } from '@/theme';

import { BankLogo } from './BankLogo';
import { offerDetailLines, offerTitle } from './labels';
import { useBankDirectory } from './useBankDirectory';

type OfferDetailProps = { offer: Offer; status: ReactNode };

export function OfferDetail({ offer, status }: OfferDetailProps) {
  const t = useTexts();
  const router = useRouter();
  const { findBank } = useBankDirectory();
  const calculations = useOfferCalculations();
  const [exportVisible, setExportVisible] = useState(false);
  const bank = findBank(offer.bankName);
  const canCalculateSavings = offer.kind === 'deposit' && !offer.isSightDeposit;
  const bankWebsite = bank?.websiteUrl ?? null;
  const offerUrl = offer.url;

  return (
    <Screen>
      {status}
      <View style={styles.hero}>
        <View style={styles.bankRow}>
          <BankLogo bankId={bank?.id} fallbackName={bank?.shortName ?? offer.bankName ?? t.noData} size="row" />
          <AppText variant="label" color="white" style={styles.bankName}>
            {offer.bankName ?? t.noData}
          </AppText>
        </View>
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

      {offer.kind === 'loan' ? <OfferCalculator key={offer.id} offer={offer} /> : null}
      {canCalculateSavings ? (
        <Button
          title={t.calculate}
          icon="calculator"
          onPress={() =>
            router.push({ pathname: '/savings-calculator', params: { offerId: String(offer.id) } })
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
      <SaveToggle offer={offer} withLabel />
      <CompareToggle offer={offer} />
      <Button
        title={t.exportPdf}
        icon="download"
        variant="secondary"
        onPress={() => setExportVisible(true)}
      />

      {offer.nominalRate === 0 ? (
        <AppText variant="caption" style={styles.notice}>
          {t.zeroRateNotice(formatRate(offer.nominalRate, t))}
        </AppText>
      ) : null}

      <View>
        {offerDetailLines(offer, t).map(({ label, value }) => (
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

      <ExportSheet
        visible={exportVisible}
        title={t.exportOfferTitle}
        formats={['pdf']}
        table={() =>
          buildOfferExportTable(offer, offer.kind === 'loan' ? calculations.applied(offer) : null, t)
        }
        onClose={() => setExportVisible(false)}
      />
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
  bankRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bankName: { flex: 1 },
  notice: {
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  section: { gap: spacing.sm },
});
