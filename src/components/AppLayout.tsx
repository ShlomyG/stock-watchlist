import { Container } from '@mantine/core';
import type { ReactNode } from 'react';
import classes from './AppLayout.module.css';

/** Centered, width-capped page that respects device safe areas (notch, status/nav bars). */
export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Container size={680} className={classes.root}>
      {children}
    </Container>
  );
}
