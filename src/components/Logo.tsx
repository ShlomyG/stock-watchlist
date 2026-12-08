import { useId } from 'react';

interface Props {
  size?: number;
}

/** App mark: a rising price line on a blue-to-teal tile. Decorative, so hidden from screen readers. */
export function Logo({ size = 40 }: Props) {
  const gradientId = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--mantine-color-blue-6)" />
          <stop offset="1" stopColor="var(--mantine-color-teal-5)" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#${gradientId})`} />
      <path
        d="M9 27 L16 19.5 L21.5 24 L30 14"
        fill="none"
        stroke="#fff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="30" cy="14" r="3" fill="#fff" />
    </svg>
  );
}
