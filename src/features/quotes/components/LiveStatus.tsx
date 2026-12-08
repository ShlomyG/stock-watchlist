import { Badge, Button, Group, Text, Tooltip } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '../../../app/hooks';
import { MARKET_STATUS_REFETCH_MS } from '../../../config/constants';
import { env, reloadWithDemo } from '../../../config/env';
import type { ConnectionStatus } from '../../../services/marketData';
import { useNow } from '../hooks/useNow';
import { selectConnectionStatus, selectLastUpdatedAt } from '../liveSlice';
import { useGetMarketStatusQuery } from '../marketDataApi';

const CONNECTION_COLOR: Record<ConnectionStatus, string> = {
  idle: 'gray',
  connecting: 'gray',
  live: 'teal',
  reconnecting: 'yellow',
  offline: 'red',
};

/** Header badges: is data live, is the market open, how fresh are the prices. */
export function LiveStatus() {
  const { t } = useTranslation();
  const connection = useAppSelector(selectConnectionStatus);
  const { data: market } = useGetMarketStatusQuery(undefined, {
    pollingInterval: MARKET_STATUS_REFETCH_MS,
  });

  const connectionLabel = env.isDemo ? t('connection.demo') : t(`connection.${connection}`);
  const connectionColor = env.isDemo ? 'violet' : CONNECTION_COLOR[connection];
  const connectionHint = env.isDemo
    ? t('connection.demoHint')
    : connection === 'offline'
      ? t('connection.offlineHint')
      : null;

  return (
    <Group gap="xs" wrap="wrap">
      <Tooltip label={connectionHint} disabled={!connectionHint} events={{ hover: true, focus: true, touch: true }}>
        <Badge variant="dot" color={connectionColor} size="md">
          {connectionLabel}
        </Badge>
      </Tooltip>

      {!env.isDemo && connection === 'offline' && (
        <Button size="compact-xs" variant="light" color="violet" onClick={() => reloadWithDemo(true)}>
          {t('connection.useDemo')}
        </Button>
      )}
      {env.demoRequested && (
        <Button size="compact-xs" variant="subtle" color="gray" onClick={() => reloadWithDemo(false)}>
          {t('connection.useLive')}
        </Button>
      )}

      {market && (
        <Tooltip
          label={t('market.closedHint')}
          disabled={market.isOpen}
          multiline
          w={240}
          events={{ hover: true, focus: true, touch: true }}
        >
          <Badge variant="light" color={market.isOpen ? 'teal' : 'gray'} size="md">
            {t(`market.${market.session}`)}
          </Badge>
        </Tooltip>
      )}

      <LastUpdated />
    </Group>
  );
}

function LastUpdated() {
  const { t } = useTranslation();
  const lastUpdatedAt = useAppSelector(selectLastUpdatedAt);
  const now = useNow();

  let label: string;
  if (lastUpdatedAt === null) label = t('updated.never');
  else {
    const seconds = Math.max(0, Math.round((now - lastUpdatedAt) / 1000));
    if (seconds < 3) label = t('updated.justNow');
    else if (seconds < 60) label = t('updated.secondsAgo', { count: seconds });
    else label = t('updated.minutesAgo', { count: Math.floor(seconds / 60) });
  }

  return (
    <Text size="xs" c="dimmed" aria-live="off">
      {label}
    </Text>
  );
}
