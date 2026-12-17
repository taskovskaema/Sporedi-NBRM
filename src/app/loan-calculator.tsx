import { Redirect, useLocalSearchParams } from 'expo-router';

import { loanCalculatorLink } from '@/calculator/calculatorModel';

export default function LoanCalculatorRedirect() {
  const { offerId, amount, months } = useLocalSearchParams<{ offerId?: string; amount?: string; months?: string }>();
  return <Redirect href={loanCalculatorLink({ offerId, amount, months })} />;
}
