import type { MarketStatus } from './types';

const NY_TIMEZONE = 'America/New_York';
const PRE_MARKET_OPEN = 4 * 60; // 04:00
const REGULAR_OPEN = 9 * 60 + 30; // 09:30
const REGULAR_CLOSE = 16 * 60; // 16:00
const POST_MARKET_CLOSE = 20 * 60; // 20:00

/**
 * Approximate US market session from the New York clock.
 * Used as a fallback (and in demo mode); ignores exchange holidays.
 */
export function getUsMarketStatusByClock(now = new Date()): MarketStatus {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: NY_TIMEZONE,
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const weekday = get('weekday');
  const minutes = Number(get('hour')) * 60 + Number(get('minute'));

  if (weekday === 'Sat' || weekday === 'Sun') return { isOpen: false, session: 'closed' };
  if (minutes >= REGULAR_OPEN && minutes < REGULAR_CLOSE) return { isOpen: true, session: 'regular' };
  if (minutes >= PRE_MARKET_OPEN && minutes < REGULAR_OPEN) return { isOpen: false, session: 'pre-market' };
  if (minutes >= REGULAR_CLOSE && minutes < POST_MARKET_CLOSE) return { isOpen: false, session: 'post-market' };
  return { isOpen: false, session: 'closed' };
}
