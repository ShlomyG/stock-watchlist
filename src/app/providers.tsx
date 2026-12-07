import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import type { ReactNode } from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import { theme } from '../theme/theme';
import { store } from './store';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ReduxProvider store={store}>
      <MantineProvider theme={theme} defaultColorScheme="auto">
        <Notifications position="bottom-center" limit={3} />
        {children}
      </MantineProvider>
    </ReduxProvider>
  );
}
