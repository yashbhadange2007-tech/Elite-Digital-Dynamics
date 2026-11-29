/**
 * The five services, in page order. Used by the services section, the first step of the enquiry
 * form and the structured data.
 */
export const SERVICES = [
  { id: 'website', name: 'Website' },
  { id: 'app', name: 'Custom app' },
  { id: 'reviews', name: 'Google review system' },
  { id: 'ai-video', name: 'AI content and video' },
  { id: 'whatsapp', name: 'WhatsApp automation' },
] as const;

export type Service = (typeof SERVICES)[number];
export type ServiceId = Service['id'];

/** The extra option wherever the visitor picks from a list. */
export const NOT_SURE = 'Not sure yet';
