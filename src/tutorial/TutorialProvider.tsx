import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { useIntro } from '@/intro/IntroProvider';

import { TutorialModal } from './TutorialModal';

const STORAGE_KEY = 'sporedi.tutorial.v1';

type TutorialContextValue = { open: () => void };

const TutorialContext = createContext<TutorialContextValue>({ open: () => undefined });

export function TutorialProvider({ children }: { children: ReactNode }) {
  const { active } = useIntro();
  const [visible, setVisible] = useState(false);
  const checked = useRef(false);
  const [session, setSession] = useState(0);

  useEffect(() => {
    if (active || checked.current) {
      return;
    }
    checked.current = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((seen) => {
        if (seen === null) {
          setVisible(true);
        }
      })
      .catch(() => undefined);
  }, [active]);

  const close = useCallback(() => {
    setVisible(false);
    AsyncStorage.setItem(STORAGE_KEY, 'seen').catch(() => undefined);
  }, []);
  const value = useMemo(
    () => ({
      open: () => {
        setSession((current) => current + 1);
        setVisible(true);
      },
    }),
    [],
  );

  return (
    <TutorialContext.Provider value={value}>
      {children}
      <TutorialModal key={session} visible={visible} onClose={close} />
    </TutorialContext.Provider>
  );
}

export const useTutorial = () => useContext(TutorialContext);
