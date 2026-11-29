import type { Metadata, Viewport } from 'next';
import { site } from '@/lib/site';

/**
 * Site-wide metadata (SPEC.md "Metadata"), re-exported by the root layout.
 * Icons, the share image and the manifest link come from the file conventions in src/app
 * (icon.svg, apple-icon.png, opengraph-image.png + .alt.txt, manifest.ts), so they are not listed here.
 * Pages set their own `title` (filled into the template) and their own canonical path.
 */
export const metadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: {
    default: 'Elite Digital Dynamics | Websites and WhatsApp automation in Pune',
    template: '%s | Elite Digital Dynamics',
  },
  description:
    'Websites, custom apps, Google review systems and WhatsApp automation for clinics, gyms, salons and hotels in Pune. Websites from ₹19,999.',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: site.name,
    title: 'Elite Digital Dynamics',
    description: 'Websites and WhatsApp systems built to bring you enquiries. For clinics, gyms, salons and hotels in Pune.',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#05070D', // --color-bg
};
