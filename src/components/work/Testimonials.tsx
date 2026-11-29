import Image from 'next/image';
import { Heading } from '@/components/ui/Heading';

type Testimonial = {
  /** Path under /public, for example `/testimonials/hotel-orient-elite.webp`. */
  src: string;
  width: number;
  height: number;
  /** Which client said it, as they agreed to be named. */
  client: string;
  /** What the screenshot says, in words, for people who cannot see it. */
  alt: string;
};

/**
 * Real WhatsApp screenshots from clients. EMPTY ON PURPOSE: the block renders nothing until the
 * owner adds an entry.
 * OWNER: add a screenshot only after that client has agreed to it being public, and with every
 * phone number in the picture hidden. These are the client's private chats.
 */
export const TESTIMONIALS: readonly Testimonial[] = [];

export function Testimonials() {
  if (TESTIMONIALS.length === 0) return null;
  return (
    <div data-testimonials className="mt-12 grid gap-6 lg:mt-16">
      <Heading level={3}>What clients told us on WhatsApp</Heading>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {TESTIMONIALS.map((item) => (
          <li key={item.src}>
            <figure className="ui-glass grid gap-3 rounded-panel p-4">
              <Image
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                sizes="(min-width: 64rem) 33vw, (min-width: 30rem) 50vw, 100vw"
                className="h-auto w-full rounded-card border border-hairline"
              />
              <figcaption className="text-small text-text-muted">{item.client}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
