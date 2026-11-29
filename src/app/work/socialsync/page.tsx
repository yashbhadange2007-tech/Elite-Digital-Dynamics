import { ArrowLeft } from '@phosphor-icons/react/dist/ssr/ArrowLeft';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CTA } from '@/components/sections/content';
import SocialSyncShowcase from '@/components/socialsync/SocialSyncShowcase';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';

export const metadata: Metadata = {
  title: 'SocialSync demo',
  description:
    'A working demo of SocialSync, the scheduling app we built for IPMH, a physiotherapy and osteopathy clinic in Pune. Sample data, nothing is posted.',
  alternates: { canonical: '/work/socialsync' },
};

/** The SocialSync demo, moved off the home page so the home page stays a short path to an enquiry. */
export default function SocialSyncPage() {
  return (
    <main id="main" data-glow="top-right">
      <Container className="pt-8">
        <Link href="/#work" className="ui-link inline-flex min-h-11 items-center gap-2 font-medium">
          <ArrowLeft aria-hidden="true" className="size-5" />
          Back to our work
        </Link>
      </Container>
      <SocialSyncShowcase headingLevel={1} />
      <Container className="pb-24">
        <Button href={CTA.href} size="lg">
          {CTA.label}
        </Button>
      </Container>
    </main>
  );
}
