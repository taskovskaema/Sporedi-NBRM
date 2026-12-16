export type RawRecord = Record<string, unknown>;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function isRecord(value: unknown): value is RawRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function toText(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

export function toNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function toPositive(value: unknown): number | null {
  const parsed = toNumber(value);
  return parsed !== null && parsed > 0 ? parsed : null;
}

export function toRate(value: unknown): number | null {
  const parsed = toNumber(value);
  return parsed !== null && parsed >= 0 ? parsed : null;
}

export function toBoolean(value: unknown): boolean | null {
  return typeof value === 'boolean' ? value : null;
}

export function toUrl(value: unknown): string | null {
  const text = toText(value);
  if (text === null || !/^https?:\/\/[^\s/]+\.[^\s/]+/i.test(text)) {
    return null;
  }
  return text.replace(/[^\x21-\x7e]+/g, encodeURIComponent);
}

export function toId(value: unknown, index: number): number {
  return toNumber(value) ?? -(index + 1);
}

export function unwrap(payload: unknown): unknown {
  if (!isRecord(payload) || payload.isSuccess !== true || !('data' in payload)) {
    throw new ApiError('The API did not return a successful envelope');
  }
  return payload.data;
}

export function unwrapList(payload: unknown): RawRecord[] {
  const data = unwrap(payload);
  if (!Array.isArray(data)) {
    throw new ApiError('The API did not return a list');
  }
  return data.filter(isRecord);
}

export function unwrapNestedList(payload: unknown): RawRecord[] {
  return unwrapList(unwrap(payload));
}
