import { useMediaQuery } from '@mantine/hooks';
import { useCallback, useRef, useState } from 'react';
import { useSwipeable } from 'react-swipeable';
import { SWIPE_OUT_MS, SWIPE_REMOVE_THRESHOLD } from '../../../config/constants';

/**
 * Swipe a row left to remove it. Touch devices only (same `hover: none` test the CSS uses),
 * so mouse users keep the hover ✕ and nothing moves under the cursor.
 *
 * The row needs `touch-action: pan-y`: the browser keeps vertical scrolling,
 * and horizontal drags come to us without blocking the page.
 */
export function useSwipeToRemove(onRemove: () => void) {
  const enabled = useMediaQuery('(hover: none)');
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1 toward the remove threshold
  const horizontal = useRef(false);
  const width = useRef(0);
  const element = useRef<HTMLElement | null>(null);

  const { ref: swipeRef, ...handlers } = useSwipeable({
    onSwipeStart: ({ dir }) => {
      // Decide once per gesture, so a vertical scroll never turns into a remove.
      horizontal.current = dir === 'Left' || dir === 'Right';
      width.current = element.current?.offsetWidth ?? 0;
    },
    onSwiping: ({ deltaX }) => {
      if (!horizontal.current) return;
      setDragging(true);
      const next = Math.min(0, deltaX); // left only
      setOffset(next);
      setProgress(width.current > 0 ? Math.min(1, -next / (width.current * SWIPE_REMOVE_THRESHOLD)) : 0);
    },
    onSwiped: ({ deltaX }) => {
      if (!horizontal.current) return;
      horizontal.current = false;
      setDragging(false);
      if (width.current > 0 && -deltaX >= width.current * SWIPE_REMOVE_THRESHOLD) {
        setOffset(-width.current); // slide out, then remove
        setTimeout(onRemove, SWIPE_OUT_MS);
      } else {
        setOffset(0); // not far enough: snap back
        setProgress(0);
      }
    },
    delta: 10,
    trackMouse: false,
  });

  const ref = useCallback(
    (el: HTMLElement | null) => {
      element.current = el;
      swipeRef(el);
    },
    [swipeRef],
  );

  if (!enabled) return { enabled, offset: 0, dragging: false, progress: 0, bind: {} };

  return { enabled, offset, dragging, progress, bind: { ref, ...handlers } };
}
