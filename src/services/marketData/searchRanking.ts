import type { SymbolInfo } from './types';

/**
 * Orders search results by how well they match what the user typed:
 * 1. symbol equals the query (AM)
 * 2. symbol starts with it (AMZN, AMGN)
 * 3. a word in the company name starts with it (American Express, Amphenol)
 * 4. everything else, in the provider's original order.
 * The sort is stable, so ties keep the provider's relevance order.
 */
export function rankSearchResults(results: SymbolInfo[], query: string): SymbolInfo[] {
  const q = query.trim().toUpperCase();
  if (!q) return results;

  const score = ({ symbol, name }: SymbolInfo) => {
    if (symbol === q) return 0;
    if (symbol.startsWith(q)) return 1;
    if (name.toUpperCase().split(/[\s.,-]+/).some((word) => word.startsWith(q))) return 2;
    return 3;
  };

  return results
    .map((item, index) => ({ item, index, score: score(item) }))
    .sort((a, b) => a.score - b.score || a.index - b.index)
    .map(({ item }) => item);
}
