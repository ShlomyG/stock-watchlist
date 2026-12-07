import { useEffect, useRef, useState } from 'react';

const FLASH_MS = 900;

/** Returns 'up' / 'down' briefly after the price changes, to drive a flash animation. */
export function usePriceFlash(price: number | undefined): 'up' | 'down' | null {
  const previous = useRef(price);
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    const before = previous.current;
    previous.current = price;
    if (price === undefined || before === undefined || price === before) return;

    setFlash(price > before ? 'up' : 'down');
    const timer = setTimeout(() => setFlash(null), FLASH_MS);
    return () => clearTimeout(timer);
  }, [price]);

  return flash;
}
