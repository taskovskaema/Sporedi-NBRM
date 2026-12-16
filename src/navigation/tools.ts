import type { Href } from 'expo-router';

import type { IconName } from '@/components/AppIcon';

export type Tool = { title: string; icon: IconName; href: Href };

export const tools: readonly Tool[] = [
  { title: 'Кредитен калкулатор', icon: 'calculator', href: '/loan-calculator' },
  { title: 'Штедење', icon: 'savings', href: '/savings-calculator' },
  { title: 'Анализа на понуда', icon: 'analysis', href: '/offer-analysis' },
  { title: 'Обратно пребарување', icon: 'reverse', href: '/reverse-search' },
  { title: 'Курсна листа', icon: 'exchange', href: '/exchange-rates' },
  { title: 'Мапа', icon: 'map', href: '/map' },
];

export const educationTool: Tool = {
  title: 'Финансиска едукација',
  icon: 'education',
  href: '/education',
};
