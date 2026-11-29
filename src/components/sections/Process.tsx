import { Heading } from '@/components/ui/Heading';
import { Reveal } from '@/components/ui/Reveal';
import { Section } from '@/components/ui/Section';
import { PROCESS } from './content';

/**
 * How we work (DESIGN.md 8): three steps hanging off one rail, each labelled with when it
 * happens. The rail is each step's own border: a blue-tinted line down the left on phones, one
 * hairline across the top from 768px. No cards; the text scrim keeps the steps readable.
 */
export default function Process() {
  return (
    <Section id="process" pose="process" title={PROCESS.title}>
      <Reveal as="ol" stagger className="text-scrim md:grid md:grid-cols-3">
        {PROCESS.steps.map((step) => (
          <li
            key={step.name}
            className="grid content-start gap-2 border-l border-hairline-strong pb-10 pl-6 last:pb-0 md:border-t md:border-l-0 md:pt-6 md:pr-8 md:pb-0 md:pl-0"
          >
            <p className="ui-num text-eyebrow text-blue-300">{step.when}</p>
            <Heading level={3}>{step.name}</Heading>
            <p className="max-w-[34ch] text-text-muted">{step.text}</p>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
