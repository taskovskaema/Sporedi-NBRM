import { createContext, use, useState, type ReactNode } from 'react';

import {
  applyDepositCalculation,
  appliedDepositFor,
  carryDepositFromList,
  clearDepositCalculation,
  depositDraftFor,
  dropPendingDeposit,
  pendingDepositFor,
  type AppliedDeposits,
  type DepositCalculationOffer,
  type DepositListValues,
  type PendingDeposits,
} from './depositCalculation';
import {
  applyCalculation,
  appliedFor,
  carryFromList,
  clearCalculation,
  draftFor,
  dropPending,
  pendingFor,
  type AppliedCalculations,
  type CalculationInput,
  type CalculationOffer,
  type ListValues,
  type PendingInputs,
} from './offerCalculation';

type OfferCalculationsValue = {
  applied: (offer: CalculationOffer) => ReturnType<typeof appliedFor>;
  draft: (offer: CalculationOffer) => CalculationInput;
  pending: (offer: CalculationOffer) => CalculationInput | null;
  apply: (offer: CalculationOffer, input: CalculationInput) => void;
  clear: (offerId: number) => void;
  carry: (offer: CalculationOffer, values: ListValues) => void;
  appliedDeposit: (offer: DepositCalculationOffer) => ReturnType<typeof appliedDepositFor>;
  depositDraft: (offer: DepositCalculationOffer) => string;
  pendingDeposit: (offer: DepositCalculationOffer) => string | null;
  applyDeposit: (offer: DepositCalculationOffer, amountText: string) => void;
  clearDeposit: (offerId: number) => void;
  carryDeposit: (offer: DepositCalculationOffer, values: DepositListValues) => void;
};

type LoanState = { calculations: AppliedCalculations; pending: PendingInputs };
type DepositState = { applied: AppliedDeposits; pending: PendingDeposits };

const OfferCalculationsContext = createContext<OfferCalculationsValue | null>(null);

export function OfferCalculationsProvider({ children }: { children: ReactNode }) {
  const [loans, setLoans] = useState<LoanState>({ calculations: {}, pending: {} });
  const [deposits, setDeposits] = useState<DepositState>({ applied: {}, pending: {} });
  return (
    <OfferCalculationsContext
      value={{
        applied: (offer) => appliedFor(loans.calculations, offer),
        draft: (offer) => draftFor(loans.calculations, offer),
        pending: (offer) => pendingFor(loans.pending, offer),
        apply: (offer, input) =>
          setLoans((current) => ({
            calculations: applyCalculation(current.calculations, offer, input),
            pending: dropPending(current.pending, offer.id),
          })),
        clear: (offerId) =>
          setLoans((current) => ({
            calculations: clearCalculation(current.calculations, offerId),
            pending: dropPending(current.pending, offerId),
          })),
        carry: (offer, values) =>
          setLoans((current) => carryFromList(current.calculations, current.pending, offer, values)),
        appliedDeposit: (offer) => appliedDepositFor(deposits.applied, offer),
        depositDraft: (offer) => depositDraftFor(deposits.applied, offer),
        pendingDeposit: (offer) => pendingDepositFor(deposits.pending, offer),
        applyDeposit: (offer, amountText) =>
          setDeposits((current) => ({
            applied: applyDepositCalculation(current.applied, offer, amountText),
            pending: dropPendingDeposit(current.pending, offer.id),
          })),
        clearDeposit: (offerId) =>
          setDeposits((current) => ({
            applied: clearDepositCalculation(current.applied, offerId),
            pending: dropPendingDeposit(current.pending, offerId),
          })),
        carryDeposit: (offer, values) =>
          setDeposits((current) => carryDepositFromList(current.applied, current.pending, offer, values)),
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
