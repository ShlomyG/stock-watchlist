import { Badge, Text } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { trendColor } from '../theme/theme';
import { formatPercentChange, formatSignedNumber, getTrend } from '../utils/format';
import classes from './PriceChange.module.css';

interface Props {
  change: number;
  changePercent: number;
}

const ARROW = { up: '▲', down: '▼', flat: '' } as const;

/**
 * Daily change as a colored % pill plus the absolute amount.
 * The arrow carries direction for color-blind users.
 */
export function PriceChange({ change, changePercent }: Props) {
  const { i18n } = useTranslation();
  const trend = getTrend(change);
  const color = trendColor[trend];

  return (
    <div className={classes.root}>
      <Badge
        variant="light"
        color={trend === 'flat' ? 'gray' : color}
        radius="sm"
        size="lg"
        className={classes.pill}
        leftSection={ARROW[trend] || undefined}
      >
        {formatPercentChange(changePercent, i18n.language)}
      </Badge>
      <Text size="xs" c={color}>
        {formatSignedNumber(change, i18n.language)}
      </Text>
    </div>
  );
}
