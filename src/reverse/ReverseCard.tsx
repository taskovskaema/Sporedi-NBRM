import { View } from 'react-native';

import { CompareToggle } from '@/compare/CompareToggle';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DetailRow } from '@/components/DetailRow';
import { formatMoney } from '@/format/format';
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
        <DetailRow label="Можен износ на кредит" value={formatMoney(principal, loan.currency)} strong />
        <DetailRow
          label="Месечна рата"
          value={formatMoney(summary.monthlyPayment, loan.currency)}
        />
        <DetailRow
          label="Вкупно за враќање"
          value={formatMoney(summary.totalPaid, loan.currency)}
          strong
        />
      </View>
      {isCapped ? (
        <AppText variant="caption">Износот е ограничен на најголемиот износ на понудата.</AppText>
      ) : null}
      <Button
        title="Отвори во калкулатор"
        icon="calculator"
        variant="secondary"
        onPress={onCalculate}
      />
    </View>
  );
}
