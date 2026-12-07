import { Combobox, Group, Loader, Text, TextInput, useCombobox } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { SEARCH_DEBOUNCE_MS, SEARCH_MIN_CHARS } from '../../../config/constants';
import { getErrorCode } from '../../quotes/marketDataApi';
import { useSearchSymbolsQuery } from '../searchApi';
import { selectWatchlistSymbols } from '../../watchlist/selectors';
import { symbolAdded } from '../../watchlist/watchlistSlice';
import classes from './AddSymbolSearch.module.css';

/** Search-as-you-type input that adds the chosen symbol to the watchlist. Full keyboard support. */
export function AddSymbolSearch() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const existing = useAppSelector(selectWatchlistSymbols);
  const [query, setQuery] = useState('');
  const [debounced] = useDebouncedValue(query.trim(), SEARCH_DEBOUNCE_MS);
  const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() });

  const enabled = debounced.length >= SEARCH_MIN_CHARS;
  // Case doesn't change the results, so "NV" and "nv" share one request and one cache entry.
  // currentData (not data): results of an earlier query must not linger under a new one that failed.
  const { currentData: results = [], isFetching, error } = useSearchSymbolsQuery(debounced.toLowerCase(), {
    skip: !enabled,
  });

  // Highlight the first result so Enter adds it right away.
  useEffect(() => {
    if (results.length) combobox.selectFirstOption();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results]);

  const handleSubmit = (symbol: string) => {
    const item = results.find((r) => r.symbol === symbol);
    if (!item || existing.includes(symbol)) return;
    dispatch(symbolAdded(item));
    setQuery('');
    combobox.closeDropdown();
  };

  const isWaiting = query.trim() !== debounced || isFetching;
  const showDropdown = query.trim().length >= SEARCH_MIN_CHARS;

  return (
    <Combobox store={combobox} onOptionSubmit={handleSubmit} classNames={{ option: classes.option }}>
      <Combobox.Target>
        <TextInput
          size="md"
          type="search"
          placeholder={t('search.placeholder')}
          aria-label={t('search.label')}
          value={query}
          autoComplete="off"
          rightSection={isWaiting && showDropdown ? <Loader size="xs" /> : null}
          onChange={(e) => {
            setQuery(e.currentTarget.value);
            combobox.openDropdown();
          }}
          onFocus={() => combobox.openDropdown()}
          onBlur={() => combobox.closeDropdown()}
        />
      </Combobox.Target>

      <Combobox.Dropdown hidden={!showDropdown}>
        <Combobox.Options mah={320} style={{ overflowY: 'auto' }}>
          {results.map((r) => {
            const added = existing.includes(r.symbol);
            return (
              <Combobox.Option value={r.symbol} key={r.symbol} disabled={added} py="sm">
                <Group justify="space-between" wrap="nowrap" gap="sm">
                  <Group gap="sm" wrap="nowrap" miw={0}>
                    <Text fw={600} w={64} style={{ flexShrink: 0 }}>
                      {r.symbol}
                    </Text>
                    <Text size="sm" c="dimmed" truncate>
                      {r.name}
                    </Text>
                  </Group>
                  <Text size="xs" c={added ? 'dimmed' : 'blue'} fw={500} style={{ flexShrink: 0 }}>
                    {added ? t('search.added') : t('search.add')}
                  </Text>
                </Group>
              </Combobox.Option>
            );
          })}

          {!isWaiting && results.length === 0 && (
            <Combobox.Empty>
              {error ? t(`errors.${getErrorCode(error)}`) : t('search.noResults', { query: debounced })}
            </Combobox.Empty>
          )}
          {isWaiting && results.length === 0 && <Combobox.Empty>{t('search.searching')}</Combobox.Empty>}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}
