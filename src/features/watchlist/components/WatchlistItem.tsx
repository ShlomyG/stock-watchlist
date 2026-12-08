import { ActionIcon, Button, Group, Paper, Skeleton, Stack, Text } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { PriceChange } from '../../../components/PriceChange';
import { QUOTE_REFETCH_MS } from '../../../config/constants';
import type { SymbolInfo } from '../../../services/marketData';
import { formatPrice } from '../../../utils/format';
import { usePriceFlash } from '../../quotes/hooks/usePriceFlash';
import { getErrorCode, useGetQuoteQuery } from '../../quotes/marketDataApi';
import { useSwipeToRemove } from '../hooks/useSwipeToRemove';
import classes from './WatchlistItem.module.css';

interface Props {
  item: SymbolInfo;
  onRemove: (item: SymbolInfo) => void;
}

export function WatchlistItem({ item, onRemove }: Props) {
  const { t, i18n } = useTranslation();
  // Live trades arrive through the stream; polling is only a safety net.
  const { data: quote, error, isLoading, refetch } = useGetQuoteQuery(item.symbol, {
    pollingInterval: QUOTE_REFETCH_MS,
    skipPollingIfUnfocused: true,
  });
  const flash = usePriceFlash(quote?.price);
  const swipe = useSwipeToRemove(() => onRemove(item));

  return (
    <li className={classes.item}>
      {/* Revealed behind the row while swiping (touch only). The ✕ button stays the accessible way to remove. */}
      {swipe.enabled && (
        <div
          className={classes.swipeAction}
          data-armed={swipe.progress >= 1 || undefined}
          style={{ opacity: swipe.offset < 0 ? 0.4 + swipe.progress * 0.6 : 0 }}
          aria-hidden
        >
          <span>✕</span>
          {t('watchlist.swipeRemove')}
        </div>
      )}
      <Paper
        {...swipe.bind}
        withBorder
        p="sm"
        pl="md"
        className={classes.row}
        data-dragging={swipe.dragging || undefined}
        style={swipe.offset ? { transform: `translateX(${swipe.offset}px)` } : undefined}
      >
        <Group justify="space-between" wrap="nowrap" gap="sm">
          <Stack gap={0} className={classes.identity}>
            <Text fw={700} size="lg" lh={1.2}>
              {item.symbol}
            </Text>
            <Text size="xs" c="dimmed" truncate title={item.name}>
              {item.name}
            </Text>
          </Stack>

          {isLoading ? (
            <Group gap="sm" wrap="nowrap" aria-label={t('quote.loading', { symbol: item.symbol })}>
              <Skeleton h={22} w={84} />
              <Skeleton h={28} w={84} />
            </Group>
          ) : quote ? (
            <div className={classes.quote}>
              <Text fw={600} size="lg" className={classes.price} data-flash={flash ?? undefined}>
                {formatPrice(quote.price, i18n.language)}
              </Text>
              <PriceChange change={quote.change} changePercent={quote.changePercent} />
            </div>
          ) : error ? (
            <Group gap="xs" wrap="nowrap">
              <Text size="sm" c="red">
                {t(`errors.${getErrorCode(error)}`)}
              </Text>
              <Button size="compact-sm" variant="subtle" onClick={() => refetch()}>
                {t('quote.retry')}
              </Button>
            </Group>
          ) : null}

          <ActionIcon
            variant="subtle"
            color="gray"
            size="lg"
            className={classes.remove}
            aria-label={t('watchlist.remove', { symbol: item.symbol })}
            onClick={() => onRemove(item)}
          >
            <span aria-hidden>✕</span>
          </ActionIcon>
        </Group>
      </Paper>
    </li>
  );
}
