import { useLocalSearchParams } from 'expo-router';

import { useLoans } from '@/api/hooks';
import { OfferDetailScreen } from '@/offers/OfferDetailScreen';

export default function LoanDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <OfferDetailScreen id={id} kind="loan" feed={useLoans()} />;
}
