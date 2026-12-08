import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { useComputedColorScheme } from '@mantine/core';
import { useEffect } from 'react';

/**
 * Android app only: keeps the status bar icons readable on the app background.
 * Light theme → dark icons, dark theme → light icons. No-op on the web.
 */
export function useNativeStatusBar() {
  const scheme = useComputedColorScheme('light');

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    // Style.Light = dark icons for a light background (and vice versa).
    StatusBar.setStyle({ style: scheme === 'dark' ? Style.Dark : Style.Light }).catch(() => {
      // Cosmetic only; ignore if the platform refuses.
    });
  }, [scheme]);
}
