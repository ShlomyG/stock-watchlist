import { Stack } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from './app/hooks';
import { AppHeader } from './components/AppHeader';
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
        <AppHeader subtitle={t('app.subtitle', { count })} status={<LiveStatus />} />

        <AddSymbolSearch />

        <main>
          <WatchlistView />
        </main>
      </Stack>
    </AppLayout>
  );
}
