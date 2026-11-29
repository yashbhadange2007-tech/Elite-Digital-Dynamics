'use client';

import { CheckCircle } from '@phosphor-icons/react/dist/ssr/CheckCircle';
import { EnvelopeSimple } from '@phosphor-icons/react/dist/ssr/EnvelopeSimple';
import { Warning } from '@phosphor-icons/react/dist/ssr/Warning';
import { WhatsappLogo } from '@phosphor-icons/react/dist/ssr/WhatsappLogo';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '@/components/ui/Button';
import { NOT_SURE, SERVICES } from '@/lib/services';
import { waLink } from '@/lib/site';
import { track } from '@/lib/track';
import { mailtoUrl, openExternal, sendToWeb3Forms, whatsappUrl } from './submit';
import { EMPTY_ENQUIRY, validateEnquiry, type Enquiry, type Errors, type FieldName } from './validation';

type Status = 'idle' | 'pending' | 'success' | 'failed' | 'opened-whatsapp' | 'opened-email';
type Action = 'whatsapp' | 'email' | 'web3forms';

/** One question per screen. The first three are a single choice; the last is the contact details. */
const CHOICES = [
  { field: 'need', legend: 'What do you need?', options: [...SERVICES.map((s) => s.name), NOT_SURE], required: true },
  { field: 'business', legend: 'What kind of business is it?', options: ['Clinic', 'Gym', 'Salon', 'Hotel', 'Other'], required: true },
  {
    field: 'budget',
    legend: 'What budget do you have in mind?',
    options: ['Under ₹15,000', '₹15,000–30,000', '₹30,000–60,000', '₹60,000+', NOT_SURE],
    required: false,
  },
] as const;
const LAST = CHOICES.length;
const STEPS = LAST + 1;

const id = (field: FieldName) => `enquiry-${field}`;
const control =
  'block h-13 w-full rounded-card border border-(--field-border) bg-(--field-fill) px-4 text-body text-text ' +
  'transition-colors duration-(--dur-1) ease-out hover:border-blue/45 focus:border-pink aria-invalid:border-error';

export type EnquiryFormProps = {
  /** Web3Forms access key. Empty or missing: the form opens WhatsApp or the email app instead. */
  accessKey?: string;
  /** Web3Forms timeout in ms (12 s). Only the preview route shortens it, for tests. */
  timeoutMs?: number;
};

/**
 * The enquiry form: four steps, one question per screen, built for one thumb.
 * Answers live in React state, so going back never loses them. With a Web3Forms key the last
 * step emails the answers; without one it opens WhatsApp (or email) with them filled in.
 */
export function EnquiryForm({ accessKey, timeoutMs }: EnquiryFormProps) {
  const keyMode = Boolean(accessKey?.trim());
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Enquiry>(EMPTY_ENQUIRY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const question = useRef<HTMLElement | null>(null);
  const questionRef = (element: HTMLElement | null) => {
    question.current = element;
  };
  const moved = useRef(false);

  // Each new screen starts at its question, for keyboards and screen readers. Not on first load.
  useEffect(() => {
    if (moved.current) question.current?.focus();
  }, [step, status]);

  const set = (field: FieldName, value: string) => {
    setAnswers((now) => ({ ...now, [field]: value }));
    setErrors((now) => {
      const rest = { ...now };
      delete rest[field as keyof Errors];
      return rest;
    });
  };
  const go = (to: number) => {
    moved.current = true;
    setStep(to);
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'pending') return;
    const found = validateEnquiry(answers);

    // Steps 1 to 3: check this screen's answer, then move on.
    if (step < LAST) {
      const { field, required } = CHOICES[step];
      if (required && found.errors[field as keyof Errors]) {
        setErrors({ [field]: found.errors[field as keyof Errors] });
        return;
      }
      go(step + 1);
      return;
    }

    // Step 4: contact details, then send.
    const invalid = (['name', 'phone', 'email'] as const).filter((field) => found.errors[field]);
    if (invalid.length) {
      flushSync(() => setErrors(Object.fromEntries(invalid.map((field) => [field, found.errors[field]]))));
      document.getElementById(id(invalid[0]))?.focus();
      return;
    }
    setErrors({});
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const action = (submitter?.value || (keyMode ? 'web3forms' : 'whatsapp')) as Action;
    const sent = { need: found.data.need, business: found.data.business, budget: found.data.budget || 'not given' };
    moved.current = true;

    if (action !== 'web3forms') {
      // Synchronous, still inside the tap: the browser treats it as the visitor's own action.
      openExternal(action === 'whatsapp' ? whatsappUrl(found.data) : mailtoUrl(found.data));
      track('enquiry_sent', { via: action, ...sent });
      setStatus(action === 'whatsapp' ? 'opened-whatsapp' : 'opened-email');
      return;
    }

    // Honeypot ticked: a bot. Show the normal thanks and send nothing.
    if ((event.currentTarget.elements.namedItem('botcheck') as HTMLInputElement | null)?.checked) {
      setStatus('success');
      return;
    }
    setStatus('pending');
    const ok = await sendToWeb3Forms(accessKey!.trim(), found.data, timeoutMs);
    if (ok) track('enquiry_sent', { via: 'form', ...sent });
    setStatus(ok ? 'success' : 'failed');
  }

  if (status === 'success') {
    return (
      <div role="status" data-enquiry="sent" className="grid justify-items-start gap-4">
        <CheckCircle aria-hidden="true" className="size-8 text-success" />
        <h3 ref={questionRef} tabIndex={-1} className="text-h3 text-text">
          Thanks, {answers.name.trim()}. We&rsquo;ll reply within 24 hours.
        </h3>
        <p className="text-text-muted">Want to talk sooner? Message us on WhatsApp.</p>
        <Button href={waLink()} external size="lg" icon={<WhatsappLogo />} className="max-sm:w-full">
          WhatsApp us
        </Button>
      </div>
    );
  }

  const pending = status === 'pending';
  const opened = status === 'opened-whatsapp' || status === 'opened-email';
  const choice = step < LAST ? CHOICES[step] : null;
  const fieldError = (field: keyof Errors) =>
    errors[field] ? (
      <p id={`${id(field)}-error`} className="flex items-start gap-2 text-small text-error">
        <Warning aria-hidden="true" className="mt-0.5 size-4 flex-none" />
        {errors[field]}
      </p>
    ) : null;
  const input = (field: 'name' | 'phone' | 'email') => ({
    id: id(field),
    name: field,
    value: answers[field],
    onChange: (event: { target: { value: string } }) => set(field, event.target.value),
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': [field === 'phone' && `${id(field)}-help`, errors[field] && `${id(field)}-error`].filter(Boolean).join(' ') || undefined,
    className: control,
  });

  return (
    <form method="post" noValidate aria-labelledby="contact-title" onSubmit={onSubmit} data-step={step + 1} className="grid gap-6">
      <div className="grid gap-2">
        <p className="ui-num text-small font-medium text-blue-300" aria-live="polite">
          Step {step + 1} of {STEPS}
        </p>
        <progress max={STEPS} value={step + 1} aria-label="Enquiry progress" className="ui-progress" />
      </div>

      {choice ? (
        <fieldset key={choice.field} className="grid gap-3" aria-describedby={errors[choice.field as keyof Errors] ? `${id(choice.field)}-error` : undefined}>
          <legend ref={questionRef} tabIndex={-1} className="mb-3 text-h3 text-text">
            {choice.legend}
            {choice.required ? null : <span className="text-body text-text-muted"> (optional)</span>}
          </legend>
          {choice.options.map((option) => (
            <label key={option} className="ui-choice">
              <input
                type="radio"
                name={choice.field}
                value={option}
                checked={answers[choice.field] === option}
                onChange={() => set(choice.field, option)}
              />
              {option}
            </label>
          ))}
          {fieldError(choice.field as keyof Errors)}
        </fieldset>
      ) : (
        <fieldset className="grid gap-5">
          <legend ref={questionRef} tabIndex={-1} className="mb-5 text-h3 text-text">
            Where do we reach you?
          </legend>
          <div className="grid gap-2">
            <label htmlFor={id('name')} className="text-small font-medium text-text">
              Your name
            </label>
            <input {...input('name')} type="text" autoComplete="name" required />
            {fieldError('name')}
          </div>
          <div className="grid gap-2">
            <label htmlFor={id('phone')} className="text-small font-medium text-text">
              Phone number
            </label>
            <input {...input('phone')} type="tel" inputMode="tel" autoComplete="tel" required />
            <p id={`${id('phone')}-help`} className="text-small text-text-muted">
              Indian mobile number, 10 digits.
            </p>
            {fieldError('phone')}
          </div>
          <div className="grid gap-2">
            <label htmlFor={id('email')} className="text-small font-medium text-text">
              Email <span className="font-normal text-text-muted">(optional)</span>
            </label>
            <input {...input('email')} type="email" inputMode="email" autoComplete="email" />
            {fieldError('email')}
          </div>
          {keyMode ? (
            <div aria-hidden="true" className="absolute -start-[200vw] size-px overflow-hidden">
              <label>
                Leave this box empty
                <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
          ) : null}
        </fieldset>
      )}

      {status === 'failed' ? (
        <p role="alert" data-enquiry="error" className="flex gap-3 rounded-card border border-error bg-navy-900/70 p-4 text-text">
          <Warning aria-hidden="true" className="mt-0.5 size-5 flex-none text-error" />
          That did not send. Your answers are still here. Try again, or send them on WhatsApp.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        {step > 0 ? (
          <Button type="button" variant="ghost" size="lg" onClick={() => go(step - 1)} disabled={pending} aria-label="Back to the previous question">
            Back
          </Button>
        ) : null}
        {choice ? (
          <Button type="submit" size="lg" className="grow sm:grow-0">
            Next
          </Button>
        ) : keyMode && status !== 'failed' ? (
          <Button type="submit" value="web3forms" size="lg" disabled={pending} className="grow sm:grow-0">
            {pending ? 'Sending…' : 'Send enquiry'}
          </Button>
        ) : (
          <>
            {keyMode ? (
              <Button type="submit" value="web3forms" size="lg" className="grow sm:grow-0">
                Try again
              </Button>
            ) : null}
            <Button type="submit" value="whatsapp" variant={keyMode ? 'ghost' : 'primary'} size="lg" icon={<WhatsappLogo />} className="grow sm:grow-0">
              Send on WhatsApp
            </Button>
            {keyMode ? null : (
              <Button type="submit" value="email" variant="ghost" size="lg" icon={<EnvelopeSimple />} className="max-sm:w-full">
                Send by email
              </Button>
            )}
          </>
        )}
      </div>

      <div role="status" className="empty:hidden">
        {opened ? (
          <p data-enquiry="opened" className="flex gap-3 rounded-card border border-hairline bg-blue-300/4 p-4 text-text">
            <CheckCircle aria-hidden="true" className="mt-0.5 size-5 flex-none text-success" />
            {status === 'opened-whatsapp' ? 'WhatsApp opened' : 'Your email app opened'} with your answers. Press send there
            and we&rsquo;ll reply within 24 hours.
          </p>
        ) : null}
      </div>

      {choice ? null : (
        <p className="text-small text-text-muted">
          We use these details only to reply to your enquiry.{' '}
          <Link href="/privacy" className="ui-link">
            Privacy
          </Link>
        </p>
      )}
    </form>
  );
}
