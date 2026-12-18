import { useLanguage, type Language } from '@/i18n/language';

const mk = {
  headline: 'Споредете\nпред да одлучите',
  intro: 'Сите кредити и депозити на едно место',
  loansHint: 'Ми требаат пари',
  depositsHint: 'Сакам да штедам',
  compareOffers: 'Спореди понуди',
};

const en: typeof mk = {
  headline: 'Compare\nbefore you decide',
  intro: 'All loans and deposits in one place',
  loansHint: 'I need money',
  depositsHint: 'I want to save',
  compareOffers: 'Compare offers',
};

const sq: typeof mk = {
  headline: 'Krahaso\npara se të vendosësh',
  intro: 'Të gjitha kreditë dhe depozitat në një vend',
  loansHint: 'Më duhen para',
  depositsHint: 'Dua të kursej',
  compareOffers: 'Krahaso ofertat',
};

const texts: Readonly<Record<Language, typeof mk>> = { mk, en, sq };

export const useHomeTexts = () => texts[useLanguage()];
