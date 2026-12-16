import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DetailRow } from '@/components/DetailRow';
import { amortizationSchedule, summarizeLoan, type LoanTerms } from '@/finance/loan';
import { formatMoney } from '@/format/format';
import { Term } from '@/glossary/Term';
import { colors, radius, spacing } from '@/theme';

import { AmortizationTable } from './AmortizationTable';

type LoanResultProps = { terms: LoanTerms; currency: string | null };

export function LoanResult({ terms, currency }: LoanResultProps) {
  const [tableVisible, setTableVisible] = useState(false);
  const summary = summarizeLoan(terms);

  if (summary === null) {
    return null;
  }
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Term variant="label" color="white">
          Месечна рата
        </Term>
        <AppText variant="title" color="gold">
          {formatMoney(summary.monthlyPayment, currency)}
        </AppText>
      </View>
      <View>
        <DetailRow label="Вкупно за враќање" value={formatMoney(summary.totalPaid, currency)} strong />
        <DetailRow label="Вкупна камата" value={formatMoney(summary.totalInterest, currency)} strong />
      </View>
      <AppText variant="caption" muted>
        Пресметка со еднакви месечни рати и објавената номинална стапка, без провизии и осигурување.
        Точниот износ го пресметува банката.
      </AppText>
      <Button
        title="Прикажи план на отплата"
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
