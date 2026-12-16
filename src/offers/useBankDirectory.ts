import { useBanks } from '@/api/hooks';
import type { Bank } from '@/api/types';

export function useBankDirectory() {
  const { data: banks = [] } = useBanks();

  const findBank = (bankName: string | null): Bank | undefined =>
    banks.find(({ name }) => name === bankName);

  const shortName = (bankName: string | null): string | null =>
    findBank(bankName)?.shortName ?? bankName;

  return { banks, findBank, shortName };
}
