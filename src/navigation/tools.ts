import type { Href } from 'expo-router';

import type { IconName } from '@/components/AppIcon';
import type { Texts } from '@/i18n/language';

export type Tool = { title: string; icon: IconName; href: Href };

export const toolList = (t: Texts): readonly Tool[] => [
  { title: t.myBudget, icon: 'budget', href: '/budget' },
  { title: t.savedOffers, icon: 'heart', href: '/saved-offers' },
  { title: t.savedComparisons, icon: 'bookmark', href: '/saved-comparisons' },
  { title: t.loanCalculator, icon: 'calculator', href: '/loan-calculator' },
  { title: t.savings, icon: 'savings', href: '/savings-calculator' },
  { title: t.offerAnalysis, icon: 'analysis', href: '/offer-analysis' },
  { title: t.reverseSearch, icon: 'reverse', href: '/reverse-search' },
  { title: t.exchangeRates, icon: 'exchange', href: '/exchange-rates' },
  { title: t.economicIndicators, icon: 'chart', href: '/economic-indicators' },
  { title: t.map, icon: 'map', href: '/map' },
];

export const educationTool: Omit<Tool, 'title'> = {
  icon: 'education',
  href: '/education',
};
