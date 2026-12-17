import { utils, write } from 'xlsx';

import { formatDateTime } from '@/format/format';
import type { Texts } from '@/i18n/language';

import { cellText, formatSavedAt, type ComparisonView } from './comparisons';

export type ExportFormat = 'pdf' | 'xlsx' | 'csv';

export type ExportTable = {
  title: string;
  kindLabel: string;
  infoLines: string[];
  header: string[];
  rows: { label: string; cells: string[]; changed: boolean }[];
  source: string;
  note: string;
};

export function buildExportTable(
  view: ComparisonView,
  title: string,
  t: Texts,
  exportedAt: Date = new Date(),
): ExportTable {
  const kind = view.offers[0]?.snapshot.kind ?? 'loan';
  const goneLines = view.offers
    .filter(({ current }) => current === null)
    .map(({ heading }) => `${heading}: ${t.savedOfferGone}`);
  return {
    title,
    kindLabel: kind === 'loan' ? t.loans : t.deposits,
    infoLines: [
      t.exportedAt(formatDateTime(exportedAt.getTime())),
      ...(view.savedAt === null ? [] : [t.comparisonSavedAt(formatSavedAt(view.savedAt))]),
      ...goneLines,
    ],
    header: [t.exportField, ...view.offers.map(({ heading }) => heading)],
    rows: view.rows.map((row) => ({
      label: row.label,
      cells: row.cells.map((cell, index) => {
        const offer = view.offers[index];
        return offer ? cellText(cell, view, offer, t) : t.noData;
      }),
      changed: row.changed,
    })),
    source: t.exportSource,
    note: t.exportNote,
  };
}

export function tableLines(table: ExportTable): string[][] {
  return [
    [table.title],
    [table.kindLabel],
    ...table.infoLines.map((line) => [line]),
    [],
    table.header,
    ...table.rows.map(({ label, cells }) => [label, ...cells]),
    [],
    [table.source],
    [table.note],
  ];
}

const csvField = (value: string): string =>
  /[",;\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

export const toCsv = (table: ExportTable): string =>
  `﻿${tableLines(table)
    .map((line) => line.map(csvField).join(','))
    .join('\r\n')}\r\n`;

export function toXlsxBase64(table: ExportTable, sheetName: string): string {
  const sheet = utils.aoa_to_sheet(tableLines(table));
  sheet['!cols'] = table.header.map((_, index) => ({ wch: index === 0 ? 32 : 44 }));
  const book = utils.book_new();
  utils.book_append_sheet(book, sheet, sheetName.slice(0, 31));
  return write(book, { type: 'base64', bookType: 'xlsx' }) as string;
}

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export function toHtml(table: ExportTable, t: Texts): string {
  const head = table.header.map((cell) => `<th>${escapeHtml(cell)}</th>`).join('');
  const body = table.rows
    .map(
      ({ label, cells, changed }) =>
        `<tr${changed ? ' class="changed"' : ''}><th scope="row">${escapeHtml(label)}</th>${cells
          .map((cell) => `<td>${escapeHtml(cell)}</td>`)
          .join('')}</tr>`,
    )
    .join('');
  const info = table.infoLines.map((line) => `<p class="info">${escapeHtml(line)}</p>`).join('');
  return `<!DOCTYPE html><html lang="mk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body{font-family:'Montserrat','Roboto','Noto Sans','Helvetica Neue',Arial,sans-serif;color:#1A2342;margin:0;padding:24px;font-size:12px}
header{background:#0D3D73;color:#FFFFFF;padding:16px 20px;border-bottom:4px solid #D1AC66;border-radius:8px 8px 0 0}
header .bank{font-size:15px;font-weight:700;margin:0}
header .app{font-size:12px;margin:4px 0 0}
h1{font-size:18px;color:#0D3D73;margin:20px 0 4px}
.kind{margin:0 0 8px;font-weight:600}
.info{margin:2px 0;color:#1A2342}
table{border-collapse:collapse;width:100%;margin-top:16px;table-layout:fixed}
th,td{border:1px solid #AEA35F;padding:8px;text-align:left;vertical-align:top;overflow-wrap:anywhere;word-break:break-word;white-space:pre-wrap}
thead th{background:#F0F4FA;color:#0D3D73;font-weight:700}
thead th:first-child{width:28%}
tbody th{background:#F0F4FA;color:#0D3D73;font-weight:600;width:28%}
td{font-weight:400;color:#1A2342}
tr.changed td{background:#FBF5E8}
footer{margin-top:20px;border-top:1px solid #D1AC66;padding-top:8px}
footer p{margin:2px 0}
</style></head><body>
<header><p class="bank">${escapeHtml(t.bankName)}</p><p class="app">${escapeHtml(t.exportAppTitle)}</p></header>
<h1>${escapeHtml(table.title)}</h1><p class="kind">${escapeHtml(table.kindLabel)}</p>${info}
<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
<footer><p>${escapeHtml(table.source)}</p><p>${escapeHtml(table.note)}</p></footer>
</body></html>`;
}

export function exportFileName(title: string, format: ExportFormat, exportedAt: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const stamp = `${exportedAt.getFullYear()}-${pad(exportedAt.getMonth() + 1)}-${pad(exportedAt.getDate())}_${pad(
    exportedAt.getHours(),
  )}${pad(exportedAt.getMinutes())}`;
  const base = title
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 60);
  return `${base || 'sporedba'}_${stamp}.${format}`;
}
