import { WhatsappLogo } from '@phosphor-icons/react/dist/ssr/WhatsappLogo';
import { ENQUIRY_HEAD } from '@/components/sections/content';
import { Button } from '@/components/ui/Button';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Section } from '@/components/ui/Section';
import { site, waLink } from '@/lib/site';
import { EnquiryForm, type EnquiryFormProps } from './EnquiryForm';

/**
 * Enquiry (DESIGN.md 8): the heading with a WhatsApp way out for people who would rather talk,
 * and the four-step form in the page's primary glass panel. Address, email and both phone
 * numbers live in the footer. From 1024px the heading sits in the left 5 columns.
 */
export default function Contact({
  accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY,
  timeoutMs,
}: EnquiryFormProps) {
  return (
    <Section
      id="contact"
      pose="contact"
      title={ENQUIRY_HEAD.title}
      lead={ENQUIRY_HEAD.lead}
      containerClassName="lg:grid lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-12"
      headerClassName="lg:col-span-5 lg:mb-8"
    >
      <GlassPanel primary className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
        <EnquiryForm accessKey={accessKey} timeoutMs={timeoutMs} />
      </GlassPanel>
      <div className="mt-8 grid justify-items-start gap-3 lg:col-span-5 lg:mt-0">
        <p className="text-text-muted">Rather talk it through? Message us or call {site.phones[1].display}.</p>
        <Button href={waLink()} external variant="ghost" icon={<WhatsappLogo />}>
          WhatsApp us
        </Button>
      </div>
    </Section>
  );
}
