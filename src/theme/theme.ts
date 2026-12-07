import { createTheme } from '@mantine/core';
import type { Trend } from '../utils/format';

export const theme = createTheme({
  primaryColor: 'blue',
  defaultRadius: 'md',
  fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  headings: { fontWeight: '700' },
});

/** Mantine color names for price direction (used with c / color props). */
export const trendColor: Record<Trend, string> = {
  up: 'teal',
  down: 'red',
  flat: 'dimmed',
};
