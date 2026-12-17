import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DetailRow } from '@/components/DetailRow';
import { amortizationSchedule, summarizeLoan, type LoanTerms } from '@/finance/loan';
import { formatMoney } from '@/format/format';
import { Term } from '@/glossary/Term';
import { useTexts } from '@/i18n/language';
import { colors, radius, spacing } from '@/theme';

import { AmortizationTable } from './AmortizationTable';

type LoanResultProps = { terms: LoanTerms; currency: string | null; paymentLabel?: string };

export function LoanResult({ terms, currency, paymentLabel }: LoanResultProps) {
  const t = useTexts();
  const [tableVisible, setTableVisible] = useState(false);
  const summary = summarizeLoan(terms);

  if (summary === null) {
    return null;
  }
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        {paymentLabel ? (
          <AppText variant="label" color="white">
            {paymentLabel}
          </AppText>
        ) : (
          <Term variant="label" color="white">
            {t.monthlyPayment}
          </Term>
        )}
        <AppText variant="title" color="gold">
          {formatMoney(summary.monthlyPayment, currency, t)}
        </AppText>
      </View>
      <View>
        <DetailRow label={t.totalPaid} value={formatMoney(summary.totalPaid, currency, t)} strong />
        <DetailRow label={t.totalInterest} value={formatMoney(summary.totalInterest, currency, t)} strong />
      </View>
      <AppText variant="caption" muted>
        {t.loanResultNotice}
      </AppText>
      <Button
        title={t.showRepaymentPlan}
        variant="secondary"
        onPress={() => setTableVisible(true)}
      />
      <AmortizationTable
        visible={tableVisible}
        rows={tableVisible ? amortizationSchedule(terms) : []}
        onClose={() => setTableVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  hero: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.navyDeep,
  },
});
