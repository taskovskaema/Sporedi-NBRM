import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type EmblemFrame = { x: number; y: number; height: number };

type IntroContextValue = {
  active: boolean;
  emblem: EmblemFrame | null;
  setEmblem: (frame: EmblemFrame) => void;
  heroBottom: number | null;
  setHeroBottom: (bottom: number) => void;
  finish: () => void;
};

const IntroContext = createContext<IntroContextValue | null>(null);

export function IntroProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(true);
  const [emblem, setEmblem] = useState<EmblemFrame | null>(null);
  const [heroBottom, setHeroBottom] = useState<number | null>(null);
  const value = useMemo(
    () => ({
      active,
      emblem,
      setEmblem,
      heroBottom,
      setHeroBottom,
      finish: () => setActive(false),
    }),
    [active, emblem, heroBottom],
  );
  return <IntroContext.Provider value={value}>{children}</IntroContext.Provider>;
}

export function useIntro(): IntroContextValue {
  const value = useContext(IntroContext);
  if (!value) {
    throw new Error('useIntro must be used inside IntroProvider');
  }
  return value;
}
