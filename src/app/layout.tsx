// First import, on purpose: the production build emits stylesheets in import order, and CSS layers
// stack in the order first seen. A component's CSS module ahead of this file would declare
// `@layer components` before Tailwind's `base`, and the reset would then beat every component style.
import './globals.css';
import type { ReactNode } from 'react';
import Footer from '@/components/sections/Footer';
import Nav from '@/components/sections/Nav';
import JsonLd from '@/components/seo/JsonLd';
import { AppInit } from '@/components/ui/AppInit';
import { SkipLinks } from '@/components/ui/SkipLinks';
import { StickyCta } from '@/components/ui/StickyCta';
import { manrope } from '@/lib/fonts';
import { MOTION_BOOT_SCRIPT } from '@/lib/quality-store';

// Owned by the SEO agent (src/components/seo/metadata.ts).
export { metadata, viewport } from '@/components/seo/metadata';

/**
 * Root layout. Frozen after the foundation pass.
 *
 * - data-glass / data-motion are the server defaults; the quality store rewrites them in the
 *   browser, and the inline script sets data-motion before first paint. That is why <html> has
 *   suppressHydrationWarning.
 * - data-scroll-behavior="smooth" tells Next to jump (not glide) to the top on route changes
 *   while the CSS keeps smooth scrolling for in-page anchors.
 * - Layer order, back to front: glow (0), sculpture (1, mounted by page.tsx), scrim (2),
 *   content (10), sticky bar (49), nav (50), skip links (100).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en-IN"
      data-glass="lite"
      data-motion="full"
      data-scroll-behavior="smooth"
      className={manrope.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT_SCRIPT }} />
        {/* Vercel Web Analytics, without a package: the stub queues events until the script loads.
            Only on Vercel builds, where /_vercel/insights exists (enable Web Analytics in the
            project's dashboard). Events are sent from src/lib/track.ts. */}
        {process.env.VERCEL ? (
          <>
            <script
              dangerouslySetInnerHTML={{
                __html: 'window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)}',
              }}
            />
            <script defer src="/_vercel/insights/script.js" />
          </>
        ) : null}
      </head>
      <body>
        <SkipLinks />
        <div className="page-glow-clip" aria-hidden="true">
          <div className="page-glow" />
        </div>
        <div className="page-scrim" aria-hidden="true" />
        <Nav />
        {children}
        <Footer />
        <StickyCta />
        <JsonLd />
        <AppInit />
      </body>
    </html>
  );
}
