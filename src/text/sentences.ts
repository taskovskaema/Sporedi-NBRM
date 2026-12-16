const BOUNDARY = /;\s*|\.(?=\s+["„(]?[А-ЯЃЅЈЉЊЌЏA-Z\d])|\.(?=[А-ЯЃЅЈЉЊЌЏ])|\n+/g;
const ABBREVIATION = /(^|[\s(])(м|г|год|бр|ден|мес|мин|макс|стр|т|н|ул|св)$/i;

export function splitSentences(text: string | null): string[] {
  if (text === null) {
    return [];
  }
  const sentences: string[] = [];
  let start = 0;
  for (const match of text.matchAll(BOUNDARY)) {
    const candidate = text.slice(start, match.index);
    if (match[0] === '.' && ABBREVIATION.test(candidate)) {
      continue;
    }
    sentences.push(candidate);
    start = match.index + match[0].length;
  }
  sentences.push(text.slice(start));
  return sentences.map((sentence) => sentence.trim()).filter((sentence) => sentence !== '');
}

export function findSentences(text: string | null, pattern: RegExp): string[] {
  return splitSentences(text).filter((sentence) => pattern.test(sentence));
}
