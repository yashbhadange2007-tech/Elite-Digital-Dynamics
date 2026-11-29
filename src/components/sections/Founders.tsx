import { InstagramLogo } from '@phosphor-icons/react/dist/ssr/InstagramLogo';
import { LinkedinLogo } from '@phosphor-icons/react/dist/ssr/LinkedinLogo';
import Image from 'next/image';
import { Heading } from '@/components/ui/Heading';
import { Reveal } from '@/components/ui/Reveal';
import { Section } from '@/components/ui/Section';
import { VisuallyHidden } from '@/components/ui/VisuallyHidden';
import { FOUNDERS } from '@/lib/founders';
import { FOUNDERS_HEAD } from './content';

/**
 * Founders (DESIGN.md 8): the two people a client deals with. The photo slot shows the founder's
 * initial until a photo is added, and a link is rendered only when its URL exists
 * (src/lib/founders.ts), so the section is honest and complete at every stage.
 */
export default function Founders() {
  return (
    <Section id="founders" pose="founders" title={FOUNDERS_HEAD.title} lead={FOUNDERS_HEAD.lead}>
      <Reveal as="ul" stagger className="grid gap-6 md:grid-cols-2 lg:gap-8">
        {FOUNDERS.map((founder) => (
          <li key={founder.name} className="ui-glass flex gap-5 rounded-panel p-5 lg:p-6">
            <div
              data-photo-slot
              className="grid size-20 flex-none place-items-center overflow-hidden rounded-card border border-hairline bg-navy-900 lg:size-24"
            >
              {founder.photo ? (
                <Image src={founder.photo} alt={`Photo of ${founder.name}`} width={192} height={192} className="size-full object-cover" />
              ) : (
                <span aria-hidden="true" className="text-h2 text-blue-300">
                  {founder.name.charAt(0)}
                </span>
              )}
            </div>
            <div className="grid content-start gap-1">
              <Heading level={3}>{founder.name}</Heading>
              <p className="text-small font-medium text-blue-300">{founder.role}</p>
              <p className="mt-1 text-text-muted">{founder.line}</p>
              {founder.linkedin || founder.instagram ? (
                <p className="mt-2 flex gap-2">
                  {(
                    [
                      [founder.linkedin, 'LinkedIn', <LinkedinLogo key="in" aria-hidden="true" className="size-6" />],
                      [founder.instagram, 'Instagram', <InstagramLogo key="ig" aria-hidden="true" className="size-6" />],
                    ] as const
                  ).map(([href, label, icon]) =>
                    href ? (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="-ml-2.5 grid size-11 place-items-center rounded-pill text-pink"
                      >
                        {icon}
                        <VisuallyHidden>
                          {founder.name} on {label} (opens in new tab)
                        </VisuallyHidden>
                      </a>
                    ) : null,
                  )}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
