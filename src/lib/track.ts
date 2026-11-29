/**
 * Sends a custom event to Vercel Web Analytics. The Vercel script (added in the root layout on
 * Vercel builds) defines `window.va`; without it, locally or with a blocker, this does nothing.
 * Events in use: `enquiry_sent` (the form) and `whatsapp_click` (any WhatsApp link).
 */
export function track(name: string, data?: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  (window as unknown as { va?: (kind: 'event', payload: { name: string; data?: Record<string, string> }) => void }).va?.(
    'event',
    { name, data },
  );
}
