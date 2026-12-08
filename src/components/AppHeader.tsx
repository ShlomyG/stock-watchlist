import { Group, Text, Title } from '@mantine/core';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import classes from './AppHeader.module.css';
import { Logo } from './Logo';

interface Props {
  /** Shown under the title, e.g. the symbol count. */
  subtitle: ReactNode;
  /** Status area: right of the title on wide screens, below it on phones. */
  status: ReactNode;
}

export function AppHeader({ subtitle, status }: Props) {
  const { t } = useTranslation();
  return (
    <header className={classes.header}>
      <Group gap="sm" wrap="nowrap">
        <Logo size={44} />
        <div>
          <Title order={1} className={classes.title}>
            {t('app.title')}
          </Title>
          <Text size="sm" c="dimmed">
            {subtitle}
          </Text>
        </div>
      </Group>
      <div className={classes.status}>{status}</div>
    </header>
  );
}
