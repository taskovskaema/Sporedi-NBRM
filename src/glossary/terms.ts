import { publishedRateTypes } from '@/api/rateTypes';
import { en } from '@/i18n/en';
import { mk, type Texts } from '@/i18n/mk';

const MATERIALS_URL = encodeURI('https://www.nbrm.mk/content/Финансиска едукација/материјали/');

export const brochures = {
  loans: {
    title: 'Што треба да знаеме пред да земеме кредит',
    url: `${MATERIALS_URL}Fin_edu_Loans.pdf`,
  },
  savings: {
    title: 'Со штедење до остварување на соништата',
    url: `${MATERIALS_URL}Fin_edu_Savings.pdf`,
  },
  home: {
    title: 'Купување дом со станбен кредит',
    url: `${MATERIALS_URL}WebBuilder_EFSE_brosch_mortg_loan_macedonian_version.pdf`,
  },
  money: {
    title: 'Паметно управување со парите – Водич за личните финансии',
    url: 'https://www.nbrm.mk/content/Pametno_upravuvanje_so_parite__web.pdf',
  },
} as const;

export type BrochureId = keyof typeof brochures;

type TermLabel = { [Key in keyof Texts]: Texts[Key] extends string ? Key : never }[keyof Texts];

export type GlossaryEntry = {
  id: string;
  term: string;
  explanation: string;
  sources: readonly { brochure: BrochureId; page: number }[];
  labels: readonly TermLabel[];
  publishedLabel?: string;
};

export const glossary: readonly GlossaryEntry[] = [
  {
    id: 'nominalRate',
    term: 'Номинална каматна стапка',
    explanation:
      'Процентот од вкупниот износ на кредитот којшто му се наплаќа на кредитокорисникот за користењето на позајмените пари. Номиналната каматна стапка не ги вклучува сите трошоци поврзани со кредитот. Кај депозитите, банките ви плаќаат камата затоа што ги чувате вашите пари кај нив.',
    sources: [
      { brochure: 'loans', page: 1 },
      { brochure: 'home', page: 10 },
      { brochure: 'savings', page: 1 },
    ],
    labels: ['nominalRate', 'nominalRateCard', 'annualNominalRate'],
  },
  {
    id: 'totalCostRate',
    term: 'Стапка на вкупни трошоци (ГСТ)',
    explanation:
      'Годишна стапка што ја вклучува номиналната каматна стапка, плус сите други надоместоци наплатени директно од страна на банката, како трошоци за осигурување, нотарски трошоци и слично. Ви овозможува полесно да направите споредба на вкупните трошоци за кредитот. Понекогаш не може да ги опфати сите надоместоци, па банката е должна писмено да ве информира за оние што не се вклучени.',
    sources: [{ brochure: 'home', page: 11 }],
    labels: ['totalCostRate', 'totalCostRateCard'],
  },
  {
    id: 'fixedRate',
    term: 'Фиксна каматна стапка',
    explanation:
      'Кај кредитот со фиксна каматна стапка, каматата е фиксна и затоа го знаете износот на ратите што треба да ги платите.',
    sources: [{ brochure: 'money', page: 96 }],
    labels: ['fixedInterest'],
    publishedLabel: publishedRateTypes.fixed,
  },
  {
    id: 'variableRate',
    term: 'Варијабилна (променлива) каматна стапка',
    explanation:
      'Стапката се менува согласно со референтната или пазарната каматна стапка. Ако референтната каматна стапка расте, вашите месечни отплати ќе бидат повисоки, а ако се намалува, ќе плаќате пониски месечни отплати. Се состои од референтна каматна стапка, плус фиксна дополнителна стапка утврдена од страна на банката.',
    sources: [
      { brochure: 'money', page: 96 },
      { brochure: 'home', page: 10 },
    ],
    labels: ['variableInterest'],
    publishedLabel: publishedRateTypes.variable,
  },
  {
    id: 'combinedRate',
    term: 'Комбинирана каматна стапка',
    explanation:
      'Комбинација на фиксна и променлива каматна стапка: плаќате фиксна каматна стапка за првите неколку години, а потоа преминувате на променлива каматна стапка за преостанатиот период.',
    sources: [{ brochure: 'home', page: 10 }],
    labels: [],
    publishedLabel: publishedRateTypes.combined,
  },
  {
    id: 'currencyClause',
    term: 'Валутна (девизна) клаузула',
    explanation:
      'Иако кредитот е одобрен (исплатен) и се отплаќа во денари, износот на кредитот и планот на отплата се пресметуваат во странска валута. Затоа, износот на ратите што треба да ги плаќате се разликува во зависност од девизниот курс на валутата на вашиот кредит.',
    sources: [{ brochure: 'home', page: 8 }],
    labels: ['currencyClause'],
  },
  {
    id: 'securedLoan',
    term: 'Обезбеден кредит (обезбедување)',
    explanation:
      'Обезбедувањето го давате за да можете да земете кредит. Банката може да ви побара определено обезбедување, согласност од жирант или административна забрана за да можете да земете кредит.',
    sources: [{ brochure: 'loans', page: 1 }],
    labels: ['secured', 'security'],
  },
  {
    id: 'annuity',
    term: 'Ануитет (месечна рата)',
    explanation:
      'Рата според план за ануитетска отплата. Месечната отплата вообичаено останува иста во текот на целото времетраење на кредитот, но соодносот помеѓу главницата и каматата се менува: во почетокот каматата е поголема од главницата, а со текот на времето делот на главницата се зголемува, а износот на каматата се намалува.',
    sources: [{ brochure: 'home', page: 12 }],
    labels: ['monthlyPayment'],
  },
  {
    id: 'repaymentTerm',
    term: 'Рок на отплата',
    explanation:
      'Временскиот период во кој мора да ги искористите средствата од кредитот и да ги вратите.',
    sources: [{ brochure: 'loans', page: 1 }],
    labels: ['repaymentTerm', 'maxTerm', 'repaymentTermMonths'],
  },
  {
    id: 'earlyRepayment',
    term: 'Предвремена отплата',
    explanation:
      'Отплата на дел од кредитот или на целиот кредит порано од планираното. Може да ви предизвика трошок, односно банката може да ви наплати казна за да ги надомести приходите од камата од кои се одрекува.',
    sources: [{ brochure: 'home', page: 12 }],
    labels: ['earlyRepayment'],
  },
  {
    id: 'fees',
    term: 'Надоместоци (провизии)',
    explanation:
      'Административни трошоци, покрај каматата, коишто обично се плаќаат еднократно, при земањето на кредитот.',
    sources: [{ brochure: 'loans', page: 1 }],
    labels: ['fees'],
  },
  {
    id: 'termDeposit',
    term: 'Орочен депозит',
    explanation:
      'Депозит врзан за одреден временски рок, краткорочен или долгорочен, за кој се добива камата. Средствата се повлекуваат по истекот на орочениот период или претходно, зависно од склучениот договор и предвидените услови.',
    sources: [{ brochure: 'money', page: 47 }],
    labels: ['termDeposit', 'depositTerm', 'depositTermMonths'],
  },
  {
    id: 'sightDeposit',
    term: 'Депозит по видување',
    explanation:
      'Депозит со флексибилен рок. Средствата ги повлекувате кога ќе ви бидат потребни, но заработувате многу помала камата.',
    sources: [{ brochure: 'savings', page: 2 }],
    labels: ['sightDeposit', 'sightDepositShort'],
  },
];

export const labelsOf = ({ labels, publishedLabel }: GlossaryEntry): string[] => [
  ...[mk, en].flatMap((texts) => labels.map((label) => texts[label])),
  ...(publishedLabel ? [publishedLabel] : []),
];

const entryByLabel = new Map(
  glossary.flatMap((entry) => labelsOf(entry).map((label) => [label, entry] as const)),
);

export const findTerm = (label: string): GlossaryEntry | undefined => entryByLabel.get(label);
