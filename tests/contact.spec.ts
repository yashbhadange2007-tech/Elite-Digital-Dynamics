import AxeBuilder from '@axe-core/playwright';
import type { Page, Route } from '@playwright/test';
import { expect, expectNoHorizontalOverflow, test } from './fixtures';

/**
 * The four-step enquiry form, on /preview/contact (`?key=demo` turns on Web3Forms mode).
 * Web3Forms is always mocked; WhatsApp and email go through `window.open`, which is recorded.
 */
test.describe.configure({ retries: 1 }); // the dev server is shared: a hot reload can hit a test

const KEY = '/preview/contact?key=demo';
const NO_KEY = '/preview/contact';
const WEB3FORMS = 'https://api.web3forms.com/**';
const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

type Seams = { __opened: string[]; __events: unknown[][] };

async function open(page: Page, url: string) {
  await page.addInitScript(() => {
    const w = window as unknown as Seams & { va: (...args: unknown[]) => void };
    w.__opened = [];
    w.__events = [];
    w.va = (...args) => w.__events.push(args);
    window.open = (target?: string | URL) => {
      w.__opened.push(String(target));
      return null;
    };
  });
  await page.goto(url);
}
const form = (page: Page) => page.locator('#contact form');
const next = (page: Page) => form(page).getByRole('button', { name: 'Next' });
const opened = (page: Page) => page.evaluate(() => (window as unknown as Seams).__opened);
const events = (page: Page) => page.evaluate(() => (window as unknown as Seams).__events);

/** Steps 1 to 3, then the contact details. Leaves the form on step 4, ready to send. */
async function answerAll(page: Page) {
  await form(page).getByLabel('WhatsApp automation').check();
  await next(page).click();
  await form(page).getByLabel('Salon').check();
  await next(page).click();
  await form(page).getByLabel('₹15,000–30,000').check();
  await next(page).click();
  await form(page).getByLabel('Your name').fill('Asha Patil');
  await form(page).getByLabel('Phone number').fill('98220 12345');
  await form(page).getByLabel('Email').fill('asha@example.in');
}
const ANSWERS = ['WhatsApp automation', 'Salon', '₹15,000–30,000', 'Asha Patil', '+919822012345', 'asha@example.in'];

test('four steps, one question per screen, with progress; going back keeps every answer', async ({ page }) => {
  await open(page, NO_KEY);
  await expect(page.locator('#contact').getByRole('heading', { level: 2 })).toHaveText('Tell us what you need.');
  await expect(page.locator('#contact')).toContainText('We reply within 24 hours.');

  const f = form(page);
  await expect(f).toHaveAttribute('data-step', '1');
  await expect(f.getByText('Step 1 of 4')).toBeVisible();
  await expect(f.locator('progress')).toHaveJSProperty('value', 1);
  await expect(f.locator('fieldset')).toHaveCount(1);
  await expect(f.locator('legend')).toHaveText('What do you need?');
  await expect(f.getByRole('radio')).toHaveCount(6);
  await expect(f.getByRole('button', { name: /Back/ })).toHaveCount(0);

  // An answer is needed before moving on, and the message says what to do.
  await next(page).click();
  await expect(f).toHaveAttribute('data-step', '1');
  await expect(f.locator('#enquiry-need-error')).toContainText('Choose one');
  await f.getByLabel('Custom app').check();
  await expect(f.locator('#enquiry-need-error')).toHaveCount(0);
  await next(page).click();

  await expect(f.locator('legend')).toHaveText('What kind of business is it?');
  await expect(f.locator('legend')).toBeFocused();
  await expect(f.getByRole('radio')).toHaveCount(5);
  await f.getByLabel('Hotel').check();
  await next(page).click();

  // Budget is optional: all four ranges and "Not sure yet", and Next works with none chosen.
  await expect(f.getByText('Step 3 of 4')).toBeVisible();
  await expect(f.locator('legend')).toContainText('(optional)');
  for (const range of ['Under ₹15,000', '₹15,000–30,000', '₹30,000–60,000', '₹60,000+', 'Not sure yet']) {
    await expect(f.getByLabel(range, { exact: true })).toBeVisible();
  }
  await next(page).click();
  await expect(f).toHaveAttribute('data-step', '4');
  await expect(f.locator('progress')).toHaveJSProperty('value', 4);
  await f.getByLabel('Your name').fill('Asha');

  // All the way back and forward again: nothing is lost.
  for (const step of ['3', '2', '1']) {
    await f.getByRole('button', { name: /Back/ }).click();
    await expect(f).toHaveAttribute('data-step', step);
  }
  await expect(f.getByLabel('Custom app')).toBeChecked();
  await next(page).click();
  await expect(f.getByLabel('Hotel')).toBeChecked();
  await next(page).click();
  await next(page).click();
  await expect(f.getByLabel('Your name')).toHaveValue('Asha');
});

test.describe('with a Web3Forms key (mocked)', () => {
  test('sending, then "We\'ll reply within 24 hours" with a WhatsApp button', async ({ page }, testInfo) => {
    let body: Record<string, unknown> = {};
    await page.route(WEB3FORMS, async (route: Route) => {
      body = route.request().postDataJSON();
      await new Promise((resolve) => setTimeout(resolve, 800));
      await route.fulfill({ json: { success: true } });
    });
    await open(page, KEY);
    await answerAll(page);
    await page.screenshot({ path: testInfo.snapshotPath('step-4.png') });
    await form(page).getByRole('button', { name: 'Send enquiry' }).click();

    const sending = form(page).getByRole('button', { name: 'Sending…' });
    await expect(sending).toBeVisible();
    await expect(sending).toHaveAttribute('aria-disabled', 'true');

    const sent = page.locator('[data-enquiry="sent"]');
    await expect(sent.getByRole('heading')).toHaveText('Thanks, Asha Patil. We’ll reply within 24 hours.');
    await expect(sent.getByRole('heading')).toBeFocused();
    const whatsapp = sent.getByRole('link', { name: /^WhatsApp us/ });
    await expect(whatsapp).toHaveAttribute('href', /^https:\/\/wa\.me\/919284507574\?text=/);
    await page.screenshot({ path: testInfo.snapshotPath('sent.png') });

    expect(body).toMatchObject({
      access_key: 'demo-key-for-tests',
      need: 'WhatsApp automation',
      business: 'Salon',
      budget: '₹15,000–30,000',
      name: 'Asha Patil',
      phone: '+919822012345',
      email: 'asha@example.in',
      botcheck: false,
    });
    expect(await events(page)).toEqual([
      ['event', { name: 'enquiry_sent', data: { via: 'form', need: 'WhatsApp automation', business: 'Salon', budget: '₹15,000–30,000' } }],
    ]);
  });

  test('contact details are checked before anything is sent', async ({ page }) => {
    let requests = 0;
    await page.route(WEB3FORMS, (route) => {
      requests++;
      return route.fulfill({ json: { success: true } });
    });
    await open(page, KEY);
    await answerAll(page);
    await form(page).getByLabel('Your name').fill('');
    await form(page).getByLabel('Phone number').fill('12345');
    await form(page).getByLabel('Email').fill('asha@');
    await form(page).getByRole('button', { name: 'Send enquiry' }).click();
    await expect(form(page).locator('#enquiry-name-error')).toHaveText('Enter your name.');
    await expect(form(page).locator('#enquiry-phone-error')).toContainText('10-digit Indian mobile number');
    await expect(form(page).locator('#enquiry-email-error')).toContainText('does not look right');
    await expect(form(page).getByLabel('Your name')).toBeFocused();
    await expect(form(page).getByLabel('Phone number')).toHaveAttribute('aria-invalid', 'true');
    expect(requests).toBe(0);
  });

  test.describe('when sending fails', () => {
    test.use({ allowedConsoleErrors: [/500/] });

    test('says so, keeps the answers, and offers Try again and WhatsApp', async ({ page }, testInfo) => {
      let ok = false;
      await page.route(WEB3FORMS, (route) => (ok ? route.fulfill({ json: { success: true } }) : route.fulfill({ status: 500, json: {} })));
      await open(page, KEY);
      await answerAll(page);
      await form(page).getByRole('button', { name: 'Send enquiry' }).click();

      await expect(page.locator('[data-enquiry="error"]')).toContainText('That did not send. Your answers are still here.');
      await expect(form(page).getByLabel('Your name')).toHaveValue('Asha Patil');
      await page.screenshot({ path: testInfo.snapshotPath('error.png') });
      expect(await events(page)).toEqual([]);

      await expect(form(page).getByRole('button', { name: 'Try again' })).toBeVisible();

      // WhatsApp carries the same answers.
      await form(page).getByRole('button', { name: 'Send on WhatsApp' }).click();
      const [url] = await opened(page);
      expect(url).toMatch(/^https:\/\/wa\.me\/919284507574\?text=/);
      for (const answer of ANSWERS) expect(decodeURIComponent(url)).toContain(answer);

      // And sending again works once the service is back.
      ok = true;
      await form(page).getByRole('button', { name: 'Send enquiry' }).click();
      await expect(page.locator('[data-enquiry="sent"]')).toBeVisible();
    });
  });

  test('honeypot ticked: thanks shown, nothing sent', async ({ page }) => {
    let requests = 0;
    await page.route(WEB3FORMS, (route) => {
      requests++;
      return route.fulfill({ json: { success: true } });
    });
    await open(page, KEY);
    await answerAll(page);
    const honeypot = form(page).locator('input[name="botcheck"]');
    await expect(honeypot).toHaveAttribute('tabindex', '-1');
    await expect(honeypot).not.toBeInViewport();
    await honeypot.evaluate((box: HTMLInputElement) => (box.checked = true));
    await form(page).getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.locator('[data-enquiry="sent"]')).toBeVisible();
    expect(requests).toBe(0);
  });
});

test('without a key: WhatsApp or email opens with the answers, and nothing is posted', async ({ page }) => {
  let requests = 0;
  await page.route(WEB3FORMS, (route) => {
    requests++;
    return route.abort();
  });
  await open(page, NO_KEY);
  await answerAll(page);
  await expect(form(page).getByRole('button', { name: 'Send enquiry' })).toHaveCount(0);

  await form(page).getByRole('button', { name: 'Send on WhatsApp' }).click();
  await expect(page.locator('[data-enquiry="opened"]')).toContainText('WhatsApp opened with your answers');
  await expect(page.locator('[data-enquiry="opened"]')).toContainText('reply within 24 hours');
  await form(page).getByRole('button', { name: 'Send by email' }).click();
  await expect(page.locator('[data-enquiry="opened"]')).toContainText('Your email app opened');

  const [whatsapp, email] = await opened(page);
  expect(whatsapp).toMatch(/^https:\/\/wa\.me\/919284507574\?text=/);
  expect(email).toMatch(/^mailto:elitedigitaldynamics\.26@gmail\.com\?subject=/);
  for (const answer of ANSWERS) {
    expect(decodeURIComponent(whatsapp)).toContain(answer);
    expect(decodeURIComponent(email)).toContain(answer);
  }
  expect((await events(page)).map((e) => (e[1] as { data: { via: string } }).data.via)).toEqual(['whatsapp', 'email']);
  expect(requests).toBe(0);
});

test('one thumb: every control is at least 44px, the main button is in reach, and the keyboard alone finishes it', async ({ page }) => {
  await open(page, NO_KEY);
  const f = form(page);
  const viewport = page.viewportSize()!;
  const tall = async () => {
    for (const control of await f.locator('.ui-choice, .ui-btn, input:not([type="radio"]):not([type="checkbox"])').all()) {
      const box = (await control.boundingBox())!;
      expect(box.height, await control.evaluate((el) => el.textContent || (el as HTMLInputElement).name)).toBeGreaterThanOrEqual(44);
    }
  };
  await tall();
  if (viewport.width < 480) {
    const row = (await f.locator('.ui-choice').first().boundingBox())!;
    expect(row.width, 'answers span the panel').toBeGreaterThan(viewport.width * 0.7);
    expect((await next(page).boundingBox())!.width, 'Next spans the panel').toBeGreaterThan(viewport.width * 0.7);
  }

  // Keyboard only: arrow to an answer, Enter moves on.
  await f.getByLabel('Website', { exact: true }).focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('Enter');
  await expect(f).toHaveAttribute('data-step', '2');
  await f.getByLabel('Clinic').focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('Enter');
  await f.getByLabel('Not sure yet').focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('Enter');
  await expect(f).toHaveAttribute('data-step', '4');
  await tall();
  await expect(f.getByLabel('Your name')).toHaveAttribute('autocomplete', 'name');
  await expect(f.getByLabel('Phone number')).toHaveAttribute('autocomplete', 'tel');
  await expect(f.getByLabel('Phone number')).toHaveAttribute('inputmode', 'tel');
  await expect(f.getByLabel('Email')).toHaveAttribute('autocomplete', 'email');
  await f.getByLabel('Your name').fill('Asha');
  await f.getByLabel('Phone number').fill('9822012345');
  await page.keyboard.press('Enter');
  expect((await opened(page))[0]).toContain('wa.me/919284507574');
  await expectNoHorizontalOverflow(page);
});

test('axe WCAG 2.1 AA on every step', async ({ page }, testInfo) => {
  await open(page, NO_KEY);
  const scan = async (label: string) => {
    const { violations } = await new AxeBuilder({ page }).include('#contact').withTags(WCAG_AA).analyze();
    expect(violations.map((v) => `${label}: ${v.id} (${v.nodes.length})`)).toEqual([]);
  };
  await next(page).click(); // with the error showing
  await scan('step 1 with error');
  await page.screenshot({ path: testInfo.snapshotPath('step-1.png') });
  await form(page).getByLabel('Website', { exact: true }).check();
  await next(page).click();
  await scan('step 2');
  await form(page).getByLabel('Gym').check();
  await next(page).click();
  await scan('step 3');
  await next(page).click();
  await scan('step 4');
  await form(page).getByRole('button', { name: 'Send on WhatsApp' }).click();
  await scan('step 4 with errors');
});
