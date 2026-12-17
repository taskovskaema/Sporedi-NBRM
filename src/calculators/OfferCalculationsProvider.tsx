import { createContext, use, useState, type ReactNode } from 'react';

import {
  applyDepositCalculation,
  appliedDepositFor,
  clearDepositCalculation,
  depositDraftFor,
  type AppliedDeposits,
  type DepositCalculationOffer,
} from './depositCalculation';
import {
  applyCalculation,
  appliedFor,
  clearCalculation,
  draftFor,
  type AppliedCalculations,
  type CalculationInput,
  type CalculationOffer,
} from './offerCalculation';

type OfferCalculationsValue = {
  applied: (offer: CalculationOffer) => ReturnType<typeof appliedFor>;
  draft: (offer: CalculationOffer) => CalculationInput;
  apply: (offer: CalculationOffer, input: CalculationInput) => void;
  clear: (offerId: number) => void;
  appliedDeposit: (offer: DepositCalculationOffer) => ReturnType<typeof appliedDepositFor>;
  depositDraft: (offer: DepositCalculationOffer) => string;
  applyDeposit: (offer: DepositCalculationOffer, amountText: string) => void;
  clearDeposit: (offerId: number) => void;
};

const OfferCalculationsContext = createContext<OfferCalculationsValue | null>(null);

export function OfferCalculationsProvider({ children }: { children: ReactNode }) {
  const [calculations, setCalculations] = useState<AppliedCalculations>({});
  const [deposits, setDeposits] = useState<AppliedDeposits>({});
  return (
    <OfferCalculationsContext
      value={{
        applied: (offer) => appliedFor(calculations, offer),
        draft: (offer) => draftFor(calculations, offer),
        apply: (offer, input) => setCalculations((current) => applyCalculation(current, offer, input)),
        clear: (offerId) => setCalculations((current) => clearCalculation(current, offerId)),
        appliedDeposit: (offer) => appliedDepositFor(deposits, offer),
        depositDraft: (offer) => depositDraftFor(deposits, offer),
        applyDeposit: (offer, amountText) =>
          setDeposits((current) => applyDepositCalculation(current, offer, amountText)),
        clearDeposit: (offerId) => setDeposits((current) => clearDepositCalculation(current, offerId)),
      }}>
      {children}
    </OfferCalculationsContext>
  );
}

export function useOfferCalculations(): OfferCalculationsValue {
  const value = use(OfferCalculationsContext);
  if (value === null) {
    throw new Error('useOfferCalculations must be used inside OfferCalculationsProvider');
  }
  return value;
}
