import { Button, Group, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { UNDO_TIMEOUT_MS } from '../../../config/constants';
import type { SymbolInfo } from '../../../services/marketData';
import { selectWatchlist } from '../selectors';
import { symbolRemoved, symbolRestored } from '../watchlistSlice';
import { EmptyState } from './EmptyState';
import { WatchlistItem } from './WatchlistItem';

export function WatchlistView() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectWatchlist);

  const handleRemove = useCallback(
    (item: SymbolInfo) => {
      const index = items.findIndex((i) => i.symbol === item.symbol);
      dispatch(symbolRemoved(item.symbol));

      const id = `removed-${item.symbol}`;
      notifications.show({
        id,
        autoClose: UNDO_TIMEOUT_MS,
        withCloseButton: false,
        message: (
          <Group justify="space-between" wrap="nowrap">
            <Text size="sm">{t('watchlist.removed', { symbol: item.symbol })}</Text>
            <Button
              size="compact-sm"
              variant="subtle"
              onClick={() => {
                dispatch(symbolRestored({ item, index }));
                notifications.hide(id);
              }}
            >
              {t('watchlist.undo')}
            </Button>
          </Group>
        ),
      });
    },
    [dispatch, items, t],
  );

  if (items.length === 0) return <EmptyState />;

  return (
    <Stack component="ul" gap="xs" p={0} m={0} aria-label={t('watchlist.label')}>
      {items.map((item) => (
        <WatchlistItem key={item.symbol} item={item} onRemove={handleRemove} />
      ))}
    </Stack>
  );
}
