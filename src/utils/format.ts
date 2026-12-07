/**
 * Number formatting through Intl so output follows the active locale.
 * Prices are USD (US exchanges only).
 */

const cache = new Map<string, Intl.NumberFormat>();

function formatter(locale: string, options: Intl.NumberFormatOptions) {
  const key = locale + JSON.stringify(options);
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, options);
    cache.set(key, f);
  }
  return f;
}

export function formatPrice(value: number, locale: string): string {
  return formatter(locale, {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: value < 1 ? 4 : 2,
  }).format(value);
}

/** e.g. "+1.24%" / "-0.50%" (expects a percentage, not a fraction). */
export function formatPercentChange(value: number, locale: string): string {
  return formatter(locale, {
    style: 'percent',
    signDisplay: 'exceptZero',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / 100);
}

/** e.g. "+2.31" / "-0.40" */
export function formatSignedNumber(value: number, locale: string): string {
  return formatter(locale, {
    signDisplay: 'exceptZero',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export type Trend = 'up' | 'down' | 'flat';

export function getTrend(change: number): Trend {
  if (change > 0) return 'up';
  if (change < 0) return 'down';
  return 'flat';
}
