import { View } from 'react-native';

import { CompareToggle } from '@/compare/CompareToggle';
import { DetailRow } from '@/components/DetailRow';
import { Notice } from '@/components/Notice';
import { formatMoney, formatOfferAmount } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { OfferCard } from '@/offers/OfferCard';
import { spacing } from '@/theme';

import type { SavingsResult } from './savings';

type SavingsCardProps = {
  result: SavingsResult;
  shortName: string | null;
  onPress: () => void;
};

export function SavingsCard({ result, shortName, onPress }: SavingsCardProps) {
  const t = useTexts();
  const { deposit, summary, isBelowMinimum } = result;
  return (
    <View style={{ gap: spacing.sm }}>
      <OfferCard offer={deposit} shortName={shortName} onPress={onPress} action={<CompareToggle offer={deposit} />} />
      {isBelowMinimum ? (
        <Notice
          message={t.amountTooLow(formatOfferAmount(deposit.minAmount, deposit.currency, t))}
        />
      ) : (
        <View>
          <DetailRow
            label={t.grossInterest}
            value={summary ? formatMoney(summary.interest, deposit.currency, t) : t.noData}
            strong
          />
          <DetailRow
            label={t.grossPayout}
            value={summary ? formatMoney(summary.payout, deposit.currency, t) : t.noData}
            strong
          />
        </View>
      )}
    </View>
  );
}
