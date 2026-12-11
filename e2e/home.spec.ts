import { expect, test } from '@playwright/test';

const LOCALES = ['ru', 'en', 'ka', 'es', 'zh', 'uk', 'hy', 'kk', 'tr', 'az', 'uz', 'ky', 'pl', 'ar', 'fr', 'de'] as const;

test.describe('home page in every language', () => {
  for (const locale of LOCALES) {
    test(`/${locale}: page, legend, map, no horizontal scroll`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));

      await page.goto(`/${locale}`);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('#legend-label + ul > li')).toHaveCount(6);
      // the map loads when it comes near the screen
      await page.locator('#map').scrollIntoViewIfNeeded();
      await expect(page.locator('[data-map-ready="true"]')).toBeVisible();
      // the 10 links of Footer.tsx (the "Cookie settings" item is a button, not a link) and plain links to the same page in the
      // other languages offered to search engines (FooterLanguageLinks)
      await expect(page.locator('footer a')).toHaveCount(locale === 'ru' || locale === 'en' ? 11 : 12);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }
});

test('the footer links to the same page in the other indexed language', async ({ page }) => {
  await page.goto('/en/methodology');
  await expect(page.locator('footer a[hreflang="ru"]')).toHaveAttribute('href', '/ru/methodology');
});

test('language switcher changes the URL and the text', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('combobox', { name: 'Language' }).selectOption('ka');
  await expect(page).toHaveURL(/\/ka$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ka');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('იპოვეთ, სად ისწავლოთ');
});

test('the first visit follows the browser language', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'es-ES' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page).toHaveURL(/\/es$/);
  await context.close();
});

test('theme toggle switches light and dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/en');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(await bg()).toBe('rgb(244, 246, 245)');

  await page.getByRole('button', { name: /Switch light/ }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  expect(await bg()).toBe('rgb(10, 26, 22)');
  await page.locator('#map').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-map-ready="true"]')).toBeVisible();
});

test('type filter hides and shows institutions', async ({ page }) => {
  await page.goto('/en');
  await page.locator('#map').scrollIntoViewIfNeeded();
  const status = page.locator('[aria-live="polite"]');
  // The number of institutions depends on what is in the database, so read it instead of assuming it.
  await expect(status).toContainText(/\d+ of \d+ shown/);
  const read = async () => {
    const [, shown, total] = /(\d+) of (\d+) shown/.exec((await status.textContent()) ?? '') ?? [];
    return { shown: Number(shown), total: Number(total) };
  };
  const all = await read();
  expect(all.total).toBeGreaterThan(0);
  expect(all.shown).toBe(all.total);

  const schools = page.getByRole('button', { name: /^School/ });
  await schools.click();
  await expect(schools).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(async () => (await read()).shown).toBeLessThan(all.total);

  await schools.click();
  await expect.poll(async () => (await read()).shown).toBe(all.total);
});

test('search finds an institution, opens its card and the details page', async ({ page }) => {
  await page.goto('/en');
  await page.getByLabel('Search by name or city').fill('Ilia State');
  await page.getByRole('button', { name: /Ilia State University/ }).click();

  const card = page.getByRole('dialog');
  await expect(card).toContainText('Ilia State University');
  await expect(card).toContainText('Georgia');
  await card.getByRole('link', { name: 'Details' }).click();

  await expect(page).toHaveURL(/\/en\/institutions\/ge\/ilia-state-university$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ilia State University');
  // Programmes (when the database has published ones) or the note that data is being collected.
  await expect(page.getByRole('heading', { level: 2, name: /^Programmes/ })).toBeVisible();
});

test('search with no match says so', async ({ page }) => {
  await page.goto('/en');
  await page.getByLabel('Search by name or city').fill('zzzzzz');
  await expect(page.getByText('Nothing found')).toBeVisible();
});

test('unknown address shows the translated not-found page', async ({ page }) => {
  await page.goto('/ru/no-such-page');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Страница не найдена');
});

test('footer pages and placeholders open', async ({ page }) => {
  for (const [path, title] of [
    ['/en/privacy', 'Privacy policy'],
    ['/en/terms', 'Terms of use'],
    ['/en/about', 'About the project'],
    ['/en/contact', 'Contact & support'],
    ['/en/login', 'Log in'],
    ['/en/register', 'Create your account'],
    ['/en/forgot-password', 'Reset your password'],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  }
});
