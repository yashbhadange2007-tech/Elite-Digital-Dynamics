import { GlassPanel } from '@/components/ui/GlassPanel';
import { Heading } from '@/components/ui/Heading';
import { Reveal } from '@/components/ui/Reveal';
import { Section } from '@/components/ui/Section';
import { SERVICES } from '@/lib/services';
import { SERVICE_DETAILS, SERVICES_HEAD } from './content';

/**
 * Services (DESIGN.md 8): one glass panel, five rows. Each row is the name and its price on the
 * left and, larger, what the owner gets on the right. No numbers: this is a menu, not a sequence.
 * The rows are revealed, never the panel (a blurred element must not animate).
 */
export default function Services() {
  return (
    <Section id="services" pose="services" title={SERVICES_HEAD.title} lead={SERVICES_HEAD.lead}>
      <GlassPanel primary>
        <Reveal as="ul" stagger>
          {SERVICES.map((service) => {
            const { result, price, note } = SERVICE_DETAILS[service.id];
            return (
              <li
                key={service.id}
                className="grid gap-x-8 gap-y-3 border-b border-hairline py-6 first:pt-0 last:border-b-0 last:pb-0 md:grid-cols-12 lg:py-8"
              >
                <div className="grid content-start gap-1 md:col-span-4">
                  <Heading level={3}>{service.name}</Heading>
                  <p data-price className="text-small font-medium text-blue-300">
                    {price}
                  </p>
                </div>
                <div className="grid content-start gap-2 md:col-span-8">
                  <p className="max-w-[46ch] text-lead text-text">{result}</p>
                  {note ? <p className="text-small text-text-muted">{note}</p> : null}
                </div>
              </li>
            );
          })}
        </Reveal>
      </GlassPanel>
    </Section>
  );
}
