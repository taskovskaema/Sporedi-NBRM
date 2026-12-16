import { createContext } from 'react';

import type { GlossaryEntry } from './terms';

export const GlossaryContext = createContext<((entry: GlossaryEntry) => void) | null>(null);
