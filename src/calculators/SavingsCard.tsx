import { View } from 'react-native';

import { CompareToggle } from '@/compare/CompareToggle';
import { DetailRow } from '@/components/DetailRow';
import { Notice } from '@/components/Notice';
import { formatMoney, formatOfferAmount, NO_DATA } from '@/format/format';
import { OfferCard } from '@/offers/OfferCard';
import { spacing } from '@/theme';

import type { SavingsResult } from './savings';

type SavingsCardProps = {
  result: SavingsResult;
  shortName: string | null;
  onPress: () => void;
};

export function SavingsCard({ result, shortName, onPress }: SavingsCardProps) {
  const { deposit, summary, isBelowMinimum } = result;
  return (
    <View style={{ gap: spacing.sm }}>
      <OfferCard offer={deposit} shortName={shortName} onPress={onPress} action={<CompareToggle offer={deposit} />} />
      {isBelowMinimum ? (
        <Notice
          message={`Износот е помал од минималниот износ за оваа понуда: ${formatOfferAmount(deposit.minAmount, deposit.currency)}`}
        />
      ) : (
        <View>
          <DetailRow
            label="Бруто камата"
            value={summary ? formatMoney(summary.interest, deposit.currency) : NO_DATA}
            strong
          />
          <DetailRow
            label="Бруто износ за исплата"
            value={summary ? formatMoney(summary.payout, deposit.currency) : NO_DATA}
            strong
          />
        </View>
      )}
    </View>
  );
}
