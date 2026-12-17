import { Redirect, useLocalSearchParams } from 'expo-router';

import { depositCalculatorLink } from '@/calculator/calculatorModel';

export default function SavingsCalculatorRedirect() {
  const { offerId } = useLocalSearchParams<{ offerId?: string }>();
  return <Redirect href={depositCalculatorLink(offerId)} />;
}
