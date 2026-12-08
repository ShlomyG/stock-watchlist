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

/** Abbreviations that stay upper case when a company name is reformatted. */
const KEEP_UPPER = new Set(['ETF', 'ADR', 'PLC', 'NV', 'NY', 'SA', 'AG', 'SE', 'LP', 'II', 'III', 'US', 'USA', 'SPDR', 'REIT']);

/**
 * Finnhub returns some names in all caps ("ALPHABET INC-CL A") and others in normal case ("Apple Inc.").
 * All-caps names become title case ("Alphabet Inc-Cl A") so the list reads consistently.
 */
export function formatCompanyName(name: string): string {
  if (name !== name.toUpperCase()) return name; // already mixed case: keep as is
  return name
    .toLowerCase()
    .replace(/[a-z0-9&'.]+/g, (word) =>
      // Abbreviations, and tickers-like words such as "S&P", "AT&T" or "3M", stay upper case.
      KEEP_UPPER.has(word.toUpperCase()) || /[&\d]/.test(word)
        ? word.toUpperCase()
        : word[0].toUpperCase() + word.slice(1),
    );
}
