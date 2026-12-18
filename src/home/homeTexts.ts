import { useLanguage, type Language } from '@/i18n/language';

const mk = {
  headline: 'Споредба на податоците од банките и штедилниците за кредитите и депозитите за физичките лица',
  intro: 'Сите кредити и депозити на едно место',
  loansHint: 'Ми требаат пари',
  depositsHint: 'Сакам да штедам',
  compareOffers: 'Спореди понуди',
};

const en: typeof mk = {
  headline: 'Comparison of data from banks and savings houses on loans and deposits for individuals',
  intro: 'All loans and deposits in one place',
  loansHint: 'I need money',
  depositsHint: 'I want to save',
  compareOffers: 'Compare offers',
};

const sq: typeof mk = {
  headline: 'Krahasimi i të dhënave nga bankat dhe shtëpitë e kursimit për kreditë dhe depozitat për personat fizikë',
  intro: 'Të gjitha kreditë dhe depozitat në një vend',
  loansHint: 'Më duhen para',
  depositsHint: 'Dua të kursej',
  compareOffers: 'Krahaso ofertat',
};

const texts: Readonly<Record<Language, typeof mk>> = { mk, en, sq };

export const useHomeTexts = () => texts[useLanguage()];
