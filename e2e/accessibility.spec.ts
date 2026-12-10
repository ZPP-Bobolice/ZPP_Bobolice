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

test('page stays usable when zoomed to 200% / narrow (WCAG 1.4.10 reflow)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
