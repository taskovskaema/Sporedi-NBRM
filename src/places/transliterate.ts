const latinByCyrillic: Readonly<Record<string, string>> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  ѓ: 'gj',
  е: 'e',
  ж: 'zh',
  з: 'z',
  ѕ: 'dz',
  и: 'i',
  ј: 'j',
  к: 'k',
  л: 'l',
  љ: 'lj',
  м: 'm',
  н: 'n',
  њ: 'nj',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  ќ: 'kj',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'c',
  ч: 'ch',
  џ: 'dzh',
  ш: 'sh',
};

export const toPlainLatin = (text: string): string =>
  [...text.toLowerCase()]
    .map((letter) => latinByCyrillic[letter] ?? letter)
    .join('')
    .replace(/c(?!h)/g, 'k');

export function toWords(text: string): string[] {
  return toPlainLatin(text)
    .split(/[^a-z0-9]+/)
    .filter((word) => word !== '');
}
