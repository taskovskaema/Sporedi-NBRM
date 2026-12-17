import { useLocalSearchParams } from 'expo-router';

import { useDeposits } from '@/api/hooks';
import { OfferDetailScreen } from '@/offers/OfferDetailScreen';

export default function DepositDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <OfferDetailScreen id={id} kind="deposit" feed={useDeposits()} />;
}
