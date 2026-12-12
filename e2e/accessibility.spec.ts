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

test.describe('sticky navigation bar', () => {
  const barBox = (page: import('@playwright/test').Page) =>
    page.locator('app-site-header').boundingBox();

  for (const path of ['/', '/polityka-prywatnosci']) {
    test(`stays at the top of the viewport while scrolling ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
      await expect.poll(async () => Math.round((await barBox(page))!.y)).toBe(0);
      await expect(page.getByRole('link', { name: /strona główna$/ })).toBeInViewport();
      await expect(page.getByRole('button', { name: 'Menu' })).toBeInViewport();
    });
  }

  test('logo is on the left and the menu button on the right', async ({ page }) => {
    await page.goto('/');
    const logo = (await page.getByRole('link', { name: /strona główna$/ }).boundingBox())!;
    const menu = (await page.getByRole('button', { name: 'Menu' }).boundingBox())!;
    const width = page.viewportSize()!.width;
    expect(logo.x + logo.width / 2).toBeLessThan(width / 2);
    expect(menu.x + menu.width / 2).toBeGreaterThan(width / 2);
  });

  test('keyboard focus is never hidden under the bar (WCAG 2.4.11)', async ({ page }) => {
    await page.goto('/');
    const bottom = (await barBox(page))!.height;
    // The browser scrolls to a newly focused element only when it is off
    // screen, so a link the user has scrolled *under* the bar would stay
    // hidden. Recreate that: park each link of the reports section in the
    // band covered by the bar, then reach it with Tab and with Shift+Tab.
    const links = page.locator('#sprawozdania a');
    const count = await links.count();
    expect(count).toBeGreaterThan(3);
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let n = 1; n < count - 1; n++) {
        const top = await page.evaluate(
          ([index, direction]) => {
            const all = [...document.querySelectorAll<HTMLElement>('#sprawozdania a')];
            const target = all[index as number];
            const neighbour = all[(index as number) + (direction === 'Tab' ? -1 : 1)];
            window.scrollTo({
              top: window.scrollY + target.getBoundingClientRect().top - 10,
              behavior: 'instant',
            });
            neighbour.focus({ preventScroll: true });
            return null;
          },
          [n, key],
        );
        expect(top).toBeNull();
        await page.keyboard.press(key);
        // Smooth scrolling is on: wait until the page stops moving.
        await expect
          .poll(async () => {
            const before = await page.evaluate(() => window.scrollY);
            await page.waitForTimeout(150);
            return before === (await page.evaluate(() => window.scrollY));
          })
          .toBe(true);
        const rect = await page.evaluate(() => document.activeElement!.getBoundingClientRect().top);
        expect(rect, `${key} to link ${n}`).toBeGreaterThanOrEqual(bottom - 1);
      }
    }
  });

  test('menu links scroll their section below the bar', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('navigation').getByRole('link', { name: 'Sprawozdania' }).click();
    await expect(page).toHaveURL(/#sprawozdania$/);
    const bottom = (await barBox(page))!.height;
    await expect
      .poll(async () => (await page.locator('#sprawozdania').boundingBox())!.y)
      .toBeGreaterThanOrEqual(bottom - 1);
  });

  test('the menu button does not stay highlighted after opening and closing', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/', { waitUntil: 'load' });
    await expect(page.locator('ui-splash')).toBeHidden({ timeout: 3000 });
    const toggle = page.getByRole('button', { name: 'Menu' });
    // On a phone this is a tap, which is what leaves :hover stuck.
    for (let i = 0; i < 2; i++) {
      if (isMobile) await toggle.tap();
      else await toggle.click();
    }
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    // The pointer is still resting on the button, and it is no longer focused.
    await expect(toggle).not.toBeFocused();
    await expect
      .poll(() => toggle.evaluate((el) => getComputedStyle(el).backgroundColor))
      .toBe('rgba(0, 0, 0, 0)');
  });

  test('the open menu panel hangs below the bar, inside the viewport', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    const bar = (await barBox(page))!;
    const panel = (await page.locator('#site-menu').boundingBox())!;
    expect(panel.y).toBeGreaterThanOrEqual(bar.y + bar.height);
    expect(panel.x).toBeGreaterThanOrEqual(0);
    expect(panel.x + panel.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  });

  test('is not sticky on very short viewports such as 400% zoom', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 200 });
    await page.goto('/');
    const position = await page
      .locator('app-site-header')
      .evaluate((el) => getComputedStyle(el).position);
    expect(position).not.toBe('sticky');
    await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
    expect((await barBox(page))!.y).toBeLessThan(0); // scrolled away
  });
});
