'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect } from 'react';
import { initGlass, initMotionPreference } from '@/lib/quality-store';
import { startScrollTracking } from '@/lib/scroll-store';
import { track } from '@/lib/track';

/**
 * Starts the two global stores and the WhatsApp tap counter. Rendered once, in the root layout.
 * Renders nothing.
 */
export function AppInit() {
  const pathname = usePathname();

  // Before paint: applies the saved or OS motion preference and the glass mode, and re-applies the root
  // attributes (React resets <html> attributes when Strict Mode remounts in development).
  useLayoutEffect(() => {
    initMotionPreference();
    initGlass();
  }, []);

  // Starts scroll tracking once; on a route change it asks for a fresh measurement of the anchors.
  useEffect(() => {
    startScrollTracking();
  }, [pathname]);

  // One listener for every WhatsApp link on the page: which part of the page the tap came from.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href^="https://wa.me/"]');
      if (!link) return;
      const place = link.closest('[data-sticky-cta], section[id], header, footer');
      track('whatsapp_click', {
        from: place?.getAttribute('data-sticky-cta') || place?.id || place?.tagName.toLowerCase() || 'page',
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
