import type { IconName } from '@/components/AppIcon';

export type TutorialStepId =
  | 'welcome'
  | 'language'
  | 'loans'
  | 'deposits'
  | 'compare'
  | 'saved'
  | 'calculator'
  | 'rates'
  | 'economy'
  | 'map'
  | 'budget'
  | 'education'
  | 'tabs'
  | 'more'
  | 'done';

export const tutorialSteps: readonly { id: TutorialStepId; icon: IconName }[] = [
  { id: 'welcome', icon: 'guide' },
  { id: 'language', icon: 'language' },
  { id: 'loans', icon: 'loans' },
  { id: 'deposits', icon: 'deposits' },
  { id: 'compare', icon: 'compare' },
  { id: 'saved', icon: 'heart' },
  { id: 'calculator', icon: 'calculator' },
  { id: 'rates', icon: 'exchange' },
  { id: 'economy', icon: 'chart' },
  { id: 'map', icon: 'map' },
  { id: 'budget', icon: 'budget' },
  { id: 'education', icon: 'education' },
  { id: 'tabs', icon: 'swap' },
  { id: 'more', icon: 'more' },
  { id: 'done', icon: 'checkmark' },
];
