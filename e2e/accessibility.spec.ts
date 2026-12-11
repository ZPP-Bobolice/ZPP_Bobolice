import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/polityka-prywatnosci', '/deklaracja-dostepnosci', '/nie-istnieje'];

// Third-party content we don't control (the OpenStreetMap embed) is excluded.
const axe = (page: import('@playwright/test').Page) =>
  new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .exclude('iframe');

for (const path of PAGES) {
  test(`${path} has no detectable WCAG 2.2 AA violations`, async ({ page }) => {
    await page.goto(path);
    const { violations } = await axe(page).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual(
      [],
    );
  });
}

test('menu and lightbox have no violations when open', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  expect((await axe(page).analyze()).violations).toEqual([]);

  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Powiększ zdjęcie' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect((await axe(page).analyze()).violations).toEqual([]);
});

test('page reflows at 320 CSS px, i.e. 400% zoom (WCAG 1.4.10)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('text spacing overrides do not clip content (WCAG 1.4.12)', async ({ page }) => {
  await page.goto('/');
  await page.addStyleTag({
    content: `* { line-height: 1.5 !important; letter-spacing: 0.12em !important;
      word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }`,
  });
  const clipped = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('body *')]
      .filter((el) => !el.closest('.visually-hidden') && el.textContent?.trim())
      .filter((el) => {
        const { overflowX, overflowY } = getComputedStyle(el);
        const hides = [overflowX, overflowY].includes('hidden');
        return (
          hides && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)
        );
      })
      .map((el) => el.className),
  );
  expect(clipped).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('logo (the home link) stays visible in forced colours', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/');
  const background = await page
    .getByRole('link', { name: /strona główna$/ })
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  // The logo is drawn in white; it needs a dark backdrop on a forced canvas.
  expect(background).not.toBe('rgba(0, 0, 0, 0)');
});
