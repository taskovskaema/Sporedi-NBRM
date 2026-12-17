import {
  cacheDirectory,
  EncodingType,
  StorageAccessFramework,
  writeAsStringAsync,
} from 'expo-file-system/legacy';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';

import type { Texts } from '@/i18n/language';

import {
  exportFileName,
  toCsv,
  toHtml,
  toXlsxBase64,
  type ExportFormat,
  type ExportTable,
} from './exportTable';

export type ExportTarget = 'share' | 'folder';
export type ExportResult = { saved: true; fileName: string } | { saved: false };

const mimeTypes: Record<ExportFormat, string> = {
  pdf: 'application/pdf',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  csv: 'text/csv',
};

const utis: Record<ExportFormat, string> = {
  pdf: 'com.adobe.pdf',
  xlsx: 'org.openxmlformats.spreadsheetml.sheet',
  csv: 'public.comma-separated-values-text',
};

type FileContent = { data: string; encoding: EncodingType };

async function fileContent(format: ExportFormat, table: ExportTable, t: Texts): Promise<FileContent> {
  if (format === 'csv') {
    return { data: toCsv(table), encoding: EncodingType.UTF8 };
  }
  if (format === 'xlsx') {
    return { data: toXlsxBase64(table, table.kindLabel), encoding: EncodingType.Base64 };
  }
  const { base64 } = await printToFileAsync({ html: toHtml(table, t), base64: true });
  if (!base64) {
    throw new Error('PDF was not created');
  }
  return { data: base64, encoding: EncodingType.Base64 };
}

export async function exportComparison(
  table: ExportTable,
  format: ExportFormat,
  target: ExportTarget,
  t: Texts,
): Promise<ExportResult> {
  const fileName = exportFileName(table.title, format);
  const content = await fileContent(format, table, t);

  if (target === 'folder') {
    const permission = await StorageAccessFramework.requestDirectoryPermissionsAsync();
    if (!permission.granted) {
      return { saved: false };
    }
    const uri = await StorageAccessFramework.createFileAsync(
      permission.directoryUri,
      fileName.replace(/\.[a-z]+$/, ''),
      mimeTypes[format],
    );
    await writeAsStringAsync(uri, content.data, { encoding: content.encoding });
    return { saved: true, fileName };
  }

  const uri = `${cacheDirectory ?? ''}${fileName}`;
  await writeAsStringAsync(uri, content.data, { encoding: content.encoding });
  await shareAsync(uri, { mimeType: mimeTypes[format], UTI: utis[format], dialogTitle: table.title });
  return { saved: false };
}
