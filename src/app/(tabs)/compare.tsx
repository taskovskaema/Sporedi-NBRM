import { useRouter } from 'expo-router';
import { useState } from 'react';

import { useDeposits, useLoans } from '@/api/hooks';
import type { Deposit, Loan, Offer } from '@/api/types';
import { rateChangeNotice, singleRepaymentNotice } from '@/calculators/loanNotices';
import { GROSS_LABEL } from '@/calculators/savings';
import { useCompare } from '@/compare/CompareProvider';
import {
  depositFactRows,
  depositResultRows,
  hasMixedCurrencies,
  loanFactRows,
  loanResultRows,
} from '@/compare/compareRows';
import { CompareTable } from '@/compare/CompareTable';
import { MAX_COMPARED, resolveCompared } from '@/compare/selection';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DataStatus } from '@/components/DataStatus';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { MessageView } from '@/components/MessageView';
import { Notice } from '@/components/Notice';
import { NumberField } from '@/components/NumberField';
import { Screen } from '@/components/Screen';
import { SourceNote } from '@/components/SourceNote';
import { parseAmount, parseMonths } from '@/format/parseInput';
import { useBankDirectory } from '@/offers/useBankDirectory';

const isLoan = (offer: Offer): offer is Loan => offer.kind === 'loan';
const isDeposit = (offer: Offer): offer is Deposit => offer.kind === 'deposit';

export default function CompareScreen() {
  const router = useRouter();
  const { selection, remove, clear } = useCompare();
  const loanFeed = useLoans();
  const depositFeed = useDeposits();
  const { shortName } = useBankDirectory();
  const [amountText, setAmountText] = useState('');
  const [monthsText, setMonthsText] = useState('');

  if (selection.length === 0) {
    return (
      <Screen>
        <MessageView
          icon="compare"
          title="Нема избрани понуди"
          message={`Изберете 2 или ${MAX_COMPARED} понуди од ист вид со „Додај во споредба“.`}
        />
        <Button title="Кредити" icon="loans" onPress={() => router.navigate('/loans')} />
        <Button title="Депозити" icon="deposits" onPress={() => router.navigate('/deposits')} />
      </Screen>
    );
  }

  const comparesLoans = selection[0]?.kind === 'loan';
  const feed = comparesLoans ? loanFeed : depositFeed;

  if (!feed.data) {
    return (
      <Screen>{feed.isPending ? <LoadingSkeleton /> : <LoadError onRetry={feed.refetch} />}</Screen>
    );
  }

  const resolved = resolveCompared<Offer>(selection, feed.data);
  const offers = resolved.map(({ offer }) => offer).filter((offer) => offer !== null);
  const missing = resolved.filter(({ offer }) => offer === null).map(({ entry }) => entry);
  const loans = offers.filter(isLoan);
  const deposits = offers.filter(isDeposit);
  const input = { amount: parseAmount(amountText), months: parseMonths(monthsText) };
  const resultRows = comparesLoans
    ? loanResultRows(loans, input)
    : depositResultRows(deposits, input);
  const rows = [...(comparesLoans ? loanFactRows(loans) : depositFactRows(deposits)), ...resultRows];
  const notices = loans.flatMap((loan) =>
    [singleRepaymentNotice(loan), rateChangeNotice(loan)]
      .filter((notice) => notice !== null)
      .map((notice) => ({ ...notice, loan })),
  );

  const removeOffer = (offer: Offer) => {
    const entry = resolved.find((item) => item.offer === offer)?.entry;
    if (entry) {
      remove(entry.id);
    }
  };

  return (
    <Screen>
      <DataStatus updatedAt={feed.dataUpdatedAt} isOffline={feed.isError} />
      {missing.map((entry) => (
        <Notice key={entry.id} message="Една избрана понуда повеќе не е објавена.">
          <Button title="Отстрани ја" variant="secondary" onPress={() => remove(entry.id)} />
        </Notice>
      ))}
      <NumberField
        label="Износ"
        value={amountText}
        onChange={setAmountText}
        isValid={input.amount !== null}
        errorMessage="Внесете износ поголем од нула"
        suffix={hasMixedCurrencies(offers) ? undefined : (offers[0]?.currency ?? undefined)}
      />
      <NumberField
        label={comparesLoans ? 'Рок на отплата во месеци' : 'Рок на орочување во месеци'}
        value={monthsText}
        onChange={setMonthsText}
        isValid={input.months !== null}
        errorMessage="Внесете цел број месеци"
        suffix="месеци"
        integer
      />
      {hasMixedCurrencies(offers) ? (
        <Notice message="Понудите се во различни валути. Износот се пресметува посебно во валутата на секоја понуда и износите не се споредуваат меѓу себе." />
      ) : null}
      {offers.length > 0 ? (
        <CompareTable
          offers={offers}
          rows={rows}
          shortName={shortName}
          onOpen={({ kind, id }) =>
            router.push({
              pathname: kind === 'loan' ? '/loan/[id]' : '/deposit/[id]',
              params: { id: String(id) },
            })
          }
          onRemove={removeOffer}
        />
      ) : null}
      <AppText variant="caption" muted>
        {resultRows.length === 0 ? 'Внесете износ и рок за да се прикаже пресметката. ' : ''}
        Најниската вредност во ред со споредливи бројки е задебелена.
      </AppText>
      {!comparesLoans ? <AppText variant="label">{GROSS_LABEL}</AppText> : null}
      {notices.map(({ loan, message, quotes }) => (
        <Notice
          key={`${loan.id}-${message}`}
          message={`${shortName(loan.bankName) ?? ''}: ${message}`}
          quotes={quotes}
        />
      ))}
      {selection.length < MAX_COMPARED ? (
        <Button
          title="Додај понуда"
          variant="secondary"
          onPress={() => router.navigate(comparesLoans ? '/loans' : '/deposits')}
        />
      ) : null}
      <Button title="Исчисти споредба" variant="secondary" onPress={clear} />
      <SourceNote />
    </Screen>
  );
}
