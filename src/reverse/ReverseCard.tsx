import { View } from 'react-native';

import { CompareToggle } from '@/compare/CompareToggle';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DetailRow } from '@/components/DetailRow';
import { formatMoney } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { OfferCard } from '@/offers/OfferCard';
import { spacing } from '@/theme';

import type { ReverseMatch } from './reverseSearch';

type ReverseCardProps = {
  match: ReverseMatch;
  shortName: string | null;
  onOpen: () => void;
  onCalculate: () => void;
};

export function ReverseCard({ match, shortName, onOpen, onCalculate }: ReverseCardProps) {
  const t = useTexts();
  const { loan, principal, isCapped, summary } = match;
  return (
    <View style={{ gap: spacing.sm, paddingBottom: spacing.md }}>
      <OfferCard
        offer={loan}
        shortName={shortName}
        onPress={onOpen}
        action={<CompareToggle offer={loan} />}
      />
      <View>
        <DetailRow label={t.possibleLoan} value={formatMoney(principal, loan.currency, t)} strong />
        <DetailRow
          label={t.monthlyPayment}
          value={formatMoney(summary.monthlyPayment, loan.currency, t)}
        />
        <DetailRow
          label={t.totalPaid}
          value={formatMoney(summary.totalPaid, loan.currency, t)}
          strong
        />
      </View>
      {isCapped ? (
        <AppText variant="caption">{t.cappedAmount}</AppText>
      ) : null}
      <Button
        title={t.openInCalculator}
        icon="calculator"
        variant="secondary"
        onPress={onCalculate}
      />
    </View>
  );
}
