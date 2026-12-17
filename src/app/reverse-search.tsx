import { Redirect, useLocalSearchParams } from 'expo-router';

import { borrowCalculatorLink } from '@/calculator/calculatorModel';

export default function ReverseSearchRedirect() {
  const { payment, currency } = useLocalSearchParams<{ payment?: string; currency?: string }>();
  return <Redirect href={borrowCalculatorLink(payment, currency)} />;
}
