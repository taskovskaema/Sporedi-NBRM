import { read, utils } from 'xlsx';

import { mapDeposits, mapLoans } from '@/api/mappers';
import type { Deposit, Loan } from '@/api/types';
import { depositFactRows, loanFactRows } from '@/compare/compareRows';
import {
  addComparison,
  canSaveComparison,
  createComparison,
  deleteComparison,
  liveView,
  newestFirst,
  parseComparisons,
  renameComparison,
  viewComparison,
} from '@/comparisons/comparisons';
import { buildExportTable, exportFileName, tableLines, toCsv, toHtml, toXlsxBase64 } from '@/comparisons/exportTable';
import { en } from '@/i18n/en';
import { mk } from '@/i18n/mk';
import { saveAllOffers, toggleSaved } from '@/saved/saved';

import depositFixture from './fixtures/deposit.json';
import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const deposits = mapDeposits(depositFixture);

const loanAt = (index: number): Loan => {
  const loan = loans[index];
  if (!loan) throw new Error(`fixture has no loan ${index}`);
  return loan;
};

const [first, second, third] = [loanAt(0), loanAt(1), loanAt(2)];
const savedAt = new Date(Date.UTC(2026, 11, 17, 9, 30));

function saved() {
  const comparison = createComparison([first, second], mk, savedAt);
  if (!comparison) throw new Error('comparison was not created');
  return comparison;
}

describe('saved comparisons', () => {
  it('saves two or three offers of one kind with their values and the time', () => {
    const comparison = saved();
    expect(comparison.kind).toBe('loan');
    expect(comparison.savedAt).toBe(savedAt.toISOString());
    expect(comparison.offers).toEqual([first, second]);
    expect(comparison.name).toBe(`${first.bankName} · ${second.bankName}`);
    expect(createComparison([first], mk)).toBeNull();
    expect(createComparison([first, second, third, loanAt(3)], mk)).toBeNull();
    const deposit = deposits[0];
    if (!deposit) throw new Error('fixture has no deposit');
    expect(canSaveComparison([first, deposit])).toBe(false);
  });

  it('adds, renames and deletes comparisons and survives storage', () => {
    const comparison = saved();
    const other = createComparison([first, second, third], mk, new Date(Date.UTC(2026, 11, 18)));
    if (!other) throw new Error('comparison was not created');
    let list = addComparison(addComparison([], comparison), other);
    expect(list.map(({ id }) => id)).toEqual([other.id, comparison.id]);
    list = renameComparison(list, comparison.id, '  Станбен кредит  ');
    expect(list.find(({ id }) => id === comparison.id)?.name).toBe('Станбен кредит');
    expect(renameComparison(list, comparison.id, '   ')).toEqual(list);
    expect(parseComparisons(JSON.stringify(list))).toEqual(list);
    list = deleteComparison(list, other.id);
    expect(list.map(({ id }) => id)).toEqual([comparison.id]);
    expect(parseComparisons('not json')).toEqual([]);
    expect(parseComparisons(JSON.stringify([{ ...comparison, offers: [{ kind: 'loan', id: 'x' }] }]))).toEqual([]);
  });

  it('shows the current values and marks only the values that changed', () => {
    const comparison = saved();
    const changed: Loan = {
      ...first,
      nominalRate: (first.nominalRate ?? 0) + 0.5,
      timestamp: '2026-12-18T10:00:18.21',
    };
    const view = viewComparison(comparison.offers, [changed, second], comparison.savedAt, mk);
    const nominal = view.rows.find(({ label }) => label === mk.nominalRate);
    expect(nominal?.changed).toBe(true);
    expect(nominal?.cells[0]?.changed).toBe(true);
    expect(nominal?.cells[1]?.changed).toBe(false);
    const dateRow = view.rows.find(({ label }) => label === mk.dataDate);
    expect(dateRow?.changed).toBe(false);
    expect(dateRow?.cells[0]?.current).toBe('18.12.2026');
    expect(view.rows.filter(({ changed: rowChanged }) => rowChanged).map(({ label }) => label)).toEqual([
      mk.nominalRate,
    ]);
    const unchanged = viewComparison(comparison.offers, [first, second], comparison.savedAt, mk);
    expect(unchanged.rows.some(({ changed: rowChanged }) => rowChanged)).toBe(false);
  });

  it('says clearly when an offer is no longer published', () => {
    const comparison = saved();
    const view = viewComparison(comparison.offers, [second], comparison.savedAt, mk);
    expect(view.offers[0]?.current).toBeNull();
    expect(view.rows.every(({ cells }) => cells[0]?.current === null && cells[0]?.changed === false)).toBe(true);
    const table = buildExportTable(view, comparison.name, mk, savedAt);
    expect(table.infoLines.some((line) => line.endsWith(mk.savedOfferGone))).toBe(true);
    expect(table.rows[0]?.cells[0]).toMatch(/^Нема во тековните податоци; зачувано на /);
  });
});

describe('comparison export', () => {
  const exportedAt = new Date(Date.UTC(2026, 11, 17, 12, 0));

  it('contains exactly the compared values, one row per field and one column per offer', () => {
    const view = liveView([first, second, third], mk);
    const table = buildExportTable(view, 'Споредба', mk, exportedAt);
    const expected = loanFactRows([first, second, third], mk);
    expect(table.header).toEqual([
      mk.exportField,
      ...[first, second, third].map((loan) => `${loan.bankName} – ${loan.loanType}`),
    ]);
    expect(table.rows.map(({ label }) => label)).toEqual(expected.map(({ label }) => label));
    expect(table.rows.map(({ cells }) => cells)).toEqual(expected.map(({ cells }) => cells.map(({ text }) => text)));
    expect(table.rows.some(({ label }) => label === mk.dataDate)).toBe(true);
    expect(table.source).toBe('Извор: sporedi.nbrm.mk, Народна банка на Република Северна Македонија');
    expect(table.note).toBe(mk.exportNote);
  });

  it('writes the same content to CSV, XLSX and the PDF page', () => {
    const deposit = deposits.slice(0, 2) as [Deposit, Deposit];
    const table = buildExportTable(liveView(deposit, mk), 'Депозити, "промо"', mk, exportedAt);
    const lines = tableLines(table);

    const csv = toCsv(table);
    expect(csv.startsWith('﻿')).toBe(true);
    expect(csv).toContain('"Депозити, ""промо"""');
    expect(csv).toContain(depositFactRows(deposit, mk)[1]?.cells[0]?.text ?? 'missing');

    const book = read(toXlsxBase64(table, table.kindLabel), { type: 'base64' });
    const sheetName = book.SheetNames[0] ?? '';
    expect(sheetName).toBe('Депозити');
    const sheet = book.Sheets[sheetName];
    if (!sheet) throw new Error('missing sheet');
    const cells = utils.sheet_to_json<string[]>(sheet, { header: 1, blankrows: true, defval: '' });
    expect(cells.map((row) => row.filter((cell) => cell !== ''))).toEqual(lines);

    const html = toHtml(table, mk);
    expect(html).toContain('<meta charset="utf-8">');
    expect(html).toContain(mk.bankName);
    expect(html).toContain('Депозити, &quot;промо&quot;');
    table.rows.forEach(({ label, cells: rowCells }) => {
      expect(html).toContain(label);
      rowCells.forEach((cell) => expect(html).toContain(cell));
    });
    expect(html).toContain(table.source);
    expect(html).toContain(table.note);
  });

  it('uses English labels in English and a safe file name', () => {
    const table = buildExportTable(liveView([first, second], en), 'Test', en, exportedAt);
    expect(table.rows[0]?.label).toBe(en.loanKind);
    expect(table.source).toBe(en.exportSource);
    expect(exportFileName('Стопанска / ТТК: "А"', 'pdf', new Date(2026, 11, 17, 9, 5))).toBe(
      'Стопанска_ТТК_А_2026-12-17_0905.pdf',
    );
  });
});

describe('Change 12: saving comparisons', () => {
  it('adds every save as a new comparison and never overwrites one', () => {
    const comparison = saved();
    const once = addComparison([], comparison);
    const twice = addComparison(once, comparison);
    const thrice = addComparison(twice, comparison);
    expect(thrice).toHaveLength(3);
    expect(new Set(thrice.map(({ id }) => id)).size).toBe(3);
    expect(thrice.map(({ offers }) => offers.length)).toEqual([2, 2, 2]);
  });

  it('lists saved comparisons newest first', () => {
    const older = createComparison([first, second], mk, new Date(Date.UTC(2026, 11, 1)));
    const newer = createComparison([second, third], mk, new Date(Date.UTC(2026, 11, 17)));
    if (!older || !newer) throw new Error('not created');
    const list = [older, newer];
    expect(newestFirst(list).map(({ id }) => id)).toEqual([newer.id, older.id]);
  });

  it('saves all offers of a comparison and skips ones already saved', () => {
    const start = toggleSaved([], second, savedAt);
    const result = saveAllOffers(start, [first, second, third], savedAt);
    expect(result.added).toBe(2);
    expect(result.skipped).toBe(1);
    expect(result.saved).toHaveLength(3);
    const again = saveAllOffers(result.saved, [first, second, third], savedAt);
    expect(again.added).toBe(0);
    expect(mk.savedAllOffers(2, 1)).toBe('Зачувани се 2 понуди во „Зачувани понуди“. 1 веќе беше зачувана.');
  });

  it('styles row headings darker than values in the PDF table', () => {
    const html = toHtml(buildExportTable(liveView([first, second], mk), 'Т', mk, savedAt), mk);
    expect(html).toContain('tbody th{background:#F0F4FA;color:#0D3D73;font-weight:600');
    expect(html).toContain('td{font-weight:400;color:#1A2342}');
    expect(html).toContain('th,td{border:1px solid #AEA35F;');
  });
});
