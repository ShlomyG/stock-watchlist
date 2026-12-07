import { Paper, Text } from '@mantine/core';
import { useTranslation } from 'react-i18next';

export function EmptyState() {
  const { t } = useTranslation();
  return (
    <Paper withBorder p="xl" ta="center" style={{ borderStyle: 'dashed' }}>
      <Text fw={600}>{t('watchlist.emptyTitle')}</Text>
      <Text size="sm" c="dimmed" mt={4}>
        {t('watchlist.emptyDescription')}
      </Text>
    </Paper>
  );
}
