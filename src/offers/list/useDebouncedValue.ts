import { useEffect, useState } from 'react';

export const TYPING_DELAY_MS = 400;

export function useDebouncedValue<Value>(value: Value, delayMs: number = TYPING_DELAY_MS): Value {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return settled;
}
