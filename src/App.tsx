import { Stack, Text, Title } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from './app/hooks';
import { AppLayout } from './components/AppLayout';
import { LiveStatus } from './features/quotes/components/LiveStatus';
import { AddSymbolSearch } from './features/search/components/AddSymbolSearch';
import { WatchlistView } from './features/watchlist/components/WatchlistView';
import { selectWatchlist } from './features/watchlist/selectors';
import { useNativeStatusBar } from './hooks/useNativeStatusBar';

export default function App() {
  const { t } = useTranslation();
  const count = useAppSelector(selectWatchlist).length;
  useNativeStatusBar();

  return (
    <AppLayout>
      <Stack gap="lg">
        <Stack gap={6} component="header">
          <Title order={1} size="h2">
            {t('app.title')}
          </Title>
          <Text size="sm" c="dimmed">
            {t('app.symbolCount', { count })}
          </Text>
          <LiveStatus />
        </Stack>

        <AddSymbolSearch />

        <main>
          <WatchlistView />
        </main>
      </Stack>
    </AppLayout>
  );
}
