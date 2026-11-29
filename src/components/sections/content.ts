import type { ServiceId } from '@/lib/services';

/**
 * Every string of the static sections. Prices, timelines and FAQ facts are the owner's own.
 * Service names come from src/lib/services.ts and contact details from src/lib/site.ts.
 */

/** Rendered by the root layout on every page, so the targets are `/#id`. */
export const NAV_LINKS = [
  { href: '/#work', label: 'Work' },
  { href: '/#services', label: 'Services' },
  { href: '/#process', label: 'Process' },
  { href: '/#faq', label: 'FAQ' },
] as const;

/** The one label for the contact intent, and where it goes from any page. */
export const CTA = { href: '/#contact', label: 'Start a project' } as const;

export const HERO = {
  eyebrow: 'Digital agency in Pune',
  title: 'Websites and WhatsApp systems built to bring you enquiries.',
  line: 'For clinics, gyms, salons and hotels in Pune. Tell us what you need and we reply within 24 hours.',
  whatsapp: 'WhatsApp us',
} as const;

export const WORK_HEAD = {
  title: 'Work you can open right now.',
  lead: 'Three client websites and one custom app. Open any of them and try it yourself.',
} as const;

export const SERVICES_HEAD = {
  title: 'What we set up for you.',
  lead: 'Pick one, or tell us the problem and we will suggest the right mix.',
} as const;

const QUOTED = 'Quoted after a 15-minute call';

/** `result` is what the owner gets, in the owner's words. `price` is the owner's own figure or wording. */
export const SERVICE_DETAILS: Record<ServiceId, { result: string; price: string; note?: string }> = {
  website: {
    result: 'Customers find you on Google and can call, book or message you in one tap.',
    price: 'From ₹19,999',
  },
  app: {
    result: 'The work your team repeats by hand is done by software built around how you run things.',
    price: QUOTED,
  },
  reviews: {
    result: 'Every happy customer gets an easy way to leave you a Google review, in their own words.',
    price: QUOTED,
    note: 'Real customers only. We never write, buy or filter reviews.',
  },
  'ai-video': {
    result: 'Fresh posts and short videos for your offers, ready for Instagram, WhatsApp and YouTube.',
    price: QUOTED,
  },
  whatsapp: {
    result: 'Every enquiry gets an instant reply, a confirmation and a follow-up, even while you are busy.',
    price: QUOTED,
  },
};

/** Timelines are the owner's own (November 2026). */
export const PROCESS = {
  title: 'Three steps from first call to launch.',
  steps: [
    { when: 'Day 1', name: 'Tell us', text: 'A call to understand your business and what you need.' },
    { when: 'Week 1 to 2', name: 'We build', text: 'We design and build it, and you see progress on WhatsApp.' },
    { when: 'Launch', name: 'You launch', text: 'It goes live, and you get 30 days of free fixes.' },
  ],
} as const;

export const FOUNDERS_HEAD = {
  title: 'The two people you will deal with.',
  lead: 'You talk to the people who build and run your project, from the first call to the last fix.',
} as const;

/** Every fact below is the owner's own (November 2026). */
export const FAQ = {
  title: 'What owners ask us first.',
  items: [
    {
      q: 'How much does it cost?',
      a: 'Websites start from ₹19,999. Custom apps and automation depend on what you need, so we quote after a 15-minute call. You pay 50% to start and 50% before launch.',
    },
    {
      q: 'How long does it take?',
      a: 'It starts with a call on day 1. We design and build in week 1 to 2, and you see progress on WhatsApp as it takes shape. Then it goes live.',
    },
    {
      q: 'Who owns the website?',
      a: 'You do. After full payment you own the website, its content and the domain.',
    },
    {
      q: 'What support do I get after launch?',
      a: 'Fixes are free for 30 days after launch. After that there is an optional monthly maintenance plan, if you want us to keep looking after it.',
    },
  ],
} as const;

export const ENQUIRY_HEAD = {
  title: 'Tell us what you need.',
  lead: 'Four quick questions. We reply within 24 hours.',
} as const;

export const FOOTER = {
  privacy: { href: '/privacy', label: 'Privacy' },
  line: '© 2026 Elite Digital Dynamics, Pune.',
} as const;
