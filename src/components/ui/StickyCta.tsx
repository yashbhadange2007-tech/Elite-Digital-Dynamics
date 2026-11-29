'use client';

import { WhatsappLogo } from '@phosphor-icons/react/dist/ssr/WhatsappLogo';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CTA } from '@/components/sections/content';
import { waLink } from '@/lib/site';
import { Button } from './Button';

/**
 * "Start a project" within reach of the thumb on every screen of a phone or tablet (the desktop
 * nav carries the button there). It appears once the hero's own buttons have scrolled away and
 * steps aside while the enquiry form is on screen, so it never doubles a button or covers a field.
 * Rendered once, in the root layout.
 */
export function StickyCta() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hide = document.querySelectorAll('[data-hero-cta], #contact form');
    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      onScreen.delete(document.documentElement);
      setShow(onScreen.size === 0);
    });
    // The root element is always on screen: it guarantees a first report on pages with no hero.
    observer.observe(document.documentElement);
    hide.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <div data-sticky-cta="sticky-bar" data-show={show ? '' : undefined} inert={!show} className="sticky-cta lg:hidden">
      <Button href={CTA.href} className="min-w-0 grow">
        {CTA.label}
      </Button>
      <Button href={waLink()} external variant="ghost" icon={<WhatsappLogo />} className="min-w-0 shrink">
        WhatsApp
      </Button>
    </div>
  );
}
