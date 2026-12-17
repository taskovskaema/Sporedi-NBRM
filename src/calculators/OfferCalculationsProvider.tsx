import { createContext, use, useState, type ReactNode } from 'react';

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
};

const OfferCalculationsContext = createContext<OfferCalculationsValue | null>(null);

export function OfferCalculationsProvider({ children }: { children: ReactNode }) {
  const [calculations, setCalculations] = useState<AppliedCalculations>({});
  return (
    <OfferCalculationsContext
      value={{
        applied: (offer) => appliedFor(calculations, offer),
        draft: (offer) => draftFor(calculations, offer),
        apply: (offer, input) => setCalculations((current) => applyCalculation(current, offer, input)),
        clear: (offerId) => setCalculations((current) => clearCalculation(current, offerId)),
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
