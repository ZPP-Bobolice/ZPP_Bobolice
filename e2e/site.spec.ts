import { expect, test } from '@playwright/test';

test.describe('home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('is prerendered Polish HTML with metadata', async ({ page, request }) => {
    const html = await (await request.get('/')).text();
    expect(html).toContain('<html lang="pl"');
    expect(html).toContain('Sprawozdania roczne'); // content present without JavaScript
    await expect(page).toHaveTitle('Fundacja Zespół Pałacowo-Parkowy w Bobolicach');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://zpp-bobolice.github.io/ZPP_Bobolice/',
    );
  });

  test('the palace stays pinned while the sections scroll over it', async ({ page }) => {
    const hero = page.locator('app-hero');
    const mission = page.locator('#misja');
    const viewport = page.viewportSize()!;
    const barHeight = (await page.locator('app-site-header').boundingBox())!.height;
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    const missionStart = (await mission.boundingBox())!.y;

    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: 'instant' }),
      viewport.height / 2,
    );
    // Pinned just below the navigation bar.
    await expect.poll(async () => Math.round((await hero.boundingBox())!.y)).toBe(barHeight);
    const missionNow = (await mission.boundingBox())!.y;
    expect(missionNow).toBeLessThan(missionStart - viewport.height / 2 + 2); // moved with the page
    // The page background covers the pinned picture: what is at the point
    // where the section starts belongs to the content layer, not the hero.
    const topmost = await page.evaluate(
      (y) => document.elementFromPoint(window.innerWidth / 2, y + 40)?.closest('app-hero') !== null,
      missionNow,
    );
    expect(topmost).toBe(false);
  });

  test('the palace scrolls normally when reduced motion is requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const barHeight = (await page.locator('app-site-header').boundingBox())!.height;
    await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' }));
    await expect
      .poll(async () => Math.round((await page.locator('app-hero').boundingBox())!.y))
      .toBe(barHeight - 300);
  });

  test('skip link moves focus to the main content', async ({ page }) => {
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Przejdź do treści' });
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });

  test('menu is a keyboard-operable disclosure', async ({ page }) => {
    const toggle = page.getByRole('button', { name: 'Menu' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();

    await toggle.click();
    await page.getByRole('navigation').getByRole('link', { name: 'Sprawozdania' }).click();
    await expect(page).toHaveURL(/#sprawozdania$/);
    await expect(page.locator('#sprawozdania')).toBeFocused();
  });

  test('menu closes when focus leaves it, so it never covers focused content', async ({ page }) => {
    const toggle = page.getByRole('button', { name: 'Menu' });
    await toggle.click();
    const links = page.getByRole('navigation').getByRole('link');
    await links.last().focus();
    await page.keyboard.press('Tab');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#site-menu')).toBeHidden();
  });

  test('menu icon and logo have strong contrast on the navigation bar (1.4.11)', async ({
    page,
  }) => {
    const ratio = await page.evaluate(() => {
      const channel = (v: number) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      const luminance = (css: string) => {
        const [r, g, b] = css.match(/[\d.]+/g)!.map(Number);
        return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
      };
      const bar = document.querySelector('.header') as HTMLElement;
      const icon = document.querySelector('.toggle') as HTMLElement;
      const [a, b] = [
        luminance(getComputedStyle(icon).color),
        luminance(getComputedStyle(bar).backgroundColor),
      ].sort((x, y) => y - x);
      return (a + 0.05) / (b + 0.05);
    });
    expect(ratio).toBeGreaterThanOrEqual(7);
  });

  test('every report links to a local PDF and a permanent GitHub copy', async ({
    page,
    request,
  }) => {
    const cards = page.locator('#sprawozdania article');
    await expect(cards).toHaveCount(4);
    for (const card of await cards.all()) {
      const pdf = await card
        .getByRole('link', { name: /^Pobierz sprawozdanie za/ })
        .getAttribute('href');
      const response = await request.get(pdf!);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toBe('application/pdf');
      // Visible label first in the accessible name, for voice control (2.5.3).
      await expect(card.getByRole('link', { name: /^Kopia archiwalna w GitHub/ })).toHaveAttribute(
        'href',
        /^https:\/\/github\.com\/ZPP-Bobolice\/ZPP_Bobolice\/blob\/reports-\d{4}\/data\/reports\/.+\.pdf$/,
      );
    }
  });

  test('gallery is operable with buttons, thumbnails and a lightbox', async ({ page }) => {
    const gallery = page.locator('app-gallery');
    const caption = gallery.locator('.caption');
    await expect(caption).toContainText('Zdjęcie 1 z 18');

    await gallery.getByRole('button', { name: 'Następne zdjęcie' }).click();
    await expect(caption).toContainText('Zdjęcie 2 z 18');
    await gallery.getByRole('button', { name: 'Poprzednie zdjęcie' }).click();
    await gallery.getByRole('button', { name: 'Poprzednie zdjęcie' }).click();
    await expect(caption).toContainText('Zdjęcie 18 z 18'); // wraps around

    await gallery.getByRole('button', { name: /^5\. / }).click();
    await expect(caption).toContainText('Zdjęcie 5 z 18');
    await expect(gallery.getByRole('button', { name: /^5\. / })).toHaveAttribute(
      'aria-current',
      'true',
    );

    const expand = gallery.getByRole('button', { name: 'Powiększ zdjęcie' });
    await expand.click();
    const dialog = page.getByRole('dialog', { name: 'Galeria – powiększenie' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(dialog).toContainText('Zdjęcie 6 z 18');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(expand).toBeFocused();
    await expect(caption).toContainText('Zdjęcie 6 z 18');
  });

  test('every image has a text alternative', async ({ page }) => {
    const missing = await page.locator('img:not([alt])').count();
    expect(missing).toBe(0);
  });

  test('runs without console errors or CSP violations', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await page.goto('/deklaracja-dostepnosci');
    // The OpenStreetMap embed may be unreachable in sandboxed CI networks.
    expect(errors.filter((e) => !e.includes('openstreetmap'))).toEqual([]);
  });
});

test('client-side navigation moves focus to the new page heading', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Deklaracja dostępności' }).click();
  await expect(page).toHaveTitle('Deklaracja dostępności – Fundacja Pałac Bobolice');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
});

test('unknown URLs return the 404 page', async ({ page }) => {
  const response = await page.goto('/to-nie-istnieje');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nie znaleziono strony');
});

test.describe('AI-generated image disclosure', () => {
  for (const path of ['/', '/deklaracja-dostepnosci']) {
    test(`footer says the top image was generated with AI on ${path}`, async ({ page }) => {
      await page.goto(path);
      const note = page
        .locator('footer')
        .getByText(/wygenerowana z użyciem sztucznej inteligencji/);
      await expect(note).toBeVisible();
      await expect(
        note.getByRole('link', { name: 'dawnej ryciny z naszej galerii' }),
      ).toHaveAttribute('href', /#galeria$/);
    });
  }

  test('the top image itself is described as AI-generated', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('app-hero img')).toHaveAttribute(
      'alt',
      /^Ilustracja wygenerowana z użyciem AI/,
    );
  });
});

test.describe('splash screen', () => {
  test('is in the prerendered page, hidden from assistive technology', async ({ request }) => {
    const html = await (await request.get('/')).text();
    expect(html).toMatch(/<ui-splash[^>]*aria-hidden="true"/);
  });

  test('shows the logo until the page has loaded, plus about a second', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    const splash = page.locator('ui-splash');
    await expect(splash.locator('img')).toHaveAttribute('alt', '');
    // Still there right after the load event: the logo gets its extra second.
    await page.waitForTimeout(400);
    await expect(splash).toBeVisible();
    await expect(splash).toBeHidden({ timeout: 3000 });
  });

  test('any key press dismisses it at once, so focus is never hidden', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Przejdź do treści' })).toBeFocused();
    await expect(page.locator('ui-splash')).toBeHidden({ timeout: 800 });
  });

  test('never blocks clicks while it is showing', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Menu' });
    await toggle.click({ timeout: 500 });
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  test('appears without animation when reduced motion is requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'load' });
    const animation = await page
      .locator('ui-splash .ui-splash__content')
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(animation).toBe('none');
    await expect(page.locator('ui-splash')).toBeHidden({ timeout: 3000 });
  });
});

test.describe('"Pokaż więcej" button', () => {
  test('sits at the bottom of the picture and leads to the mission', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await expect(page.locator('ui-splash')).toBeHidden({ timeout: 3000 });
    const more = page.getByRole('link', { name: 'Pokaż więcej o misji fundacji' });
    const box = (await more.boundingBox())!;
    const hero = (await page.locator('app-hero').boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(hero.y + hero.height);
    expect(box.y).toBeGreaterThan(hero.y + hero.height / 2);
    expect(Math.abs(box.x + box.width / 2 - page.viewportSize()!.width / 2)).toBeLessThan(2);

    await more.click();
    await expect(page).toHaveURL(/#misja$/);
    await expect(page.locator('#misja')).toBeFocused();
    await expect(page.locator('#misja h2')).toBeInViewport();
  });

  test('keeps text contrast even over the lightest part of the picture', async ({ page }) => {
    // Measure what visitors see: after the splash, and after the colour
    // transitions that run once while the app starts have finished.
    await page.goto('/', { waitUntil: 'load' });
    await expect(page.locator('ui-splash')).toBeHidden({ timeout: 3000 });
    const ratio = await page
      .getByRole('link', { name: 'Pokaż więcej o misji fundacji' })
      .evaluate(async (el) => {
        await Promise.all(el.getAnimations().map((animation) => animation.finished));
        const style = getComputedStyle(el);
        const nums = (css: string) => css.match(/[\d.]+/g)!.map(Number);
        const channel = (v: number) => {
          const c = v / 255;
          return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        };
        const lum = ([r, g, b]: number[]) =>
          0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
        // Worst case: the translucent background composited over pure white.
        const [r, g, b, a = 1] = nums(style.backgroundColor);
        const over = [r, g, b].map((c) => c * a + 255 * (1 - a));
        const [hi, lo] = [lum(nums(style.color)), lum(over)].sort((x, y) => y - x);
        return (hi + 0.05) / (lo + 0.05);
      });
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});

test.describe('GitHub Pages hosting', () => {
  test('every page carries its own Content-Security-Policy in a <meta> tag', async ({
    request,
  }) => {
    for (const path of ['/', '/polityka-prywatnosci/', '/deklaracja-dostepnosci/', '/404.html']) {
      const html = await (await request.get(path)).text();
      const csp = /<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1];
      expect(csp, path).toBeTruthy();
      expect(csp, path).toContain("default-src 'self'");
      expect(csp, path).not.toContain("unsafe-inline' '"); // scripts are allowed by hash only
      expect(/script-src[^;]*'unsafe-inline'/.test(csp!), path).toBe(false);
      // The policy comes before any script or stylesheet.
      expect(html.indexOf('Content-Security-Policy'), path).toBeLessThan(html.indexOf('<script'));
    }
  });

  test('old addresses of the previous site lead to the new ones', async ({ page }) => {
    for (const [old, expected] of [
      ['/index.htm', /\/$/],
      ['/polityka-prywatnosci.html', /\/polityka-prywatnosci\/?$/],
      ['/deklaracja-dostepnosci.html', /\/deklaracja-dostepnosci\/?$/],
      ['/example.htm', /\/#sprawozdania$/],
    ] as const) {
      await page.goto(old);
      await expect(page, old).toHaveURL(expected);
    }
  });

  test('the old report file names lead to the archived PDFs', async ({ page }) => {
    // Opening a PDF may end as a download or in the viewer; either way the
    // browser must ask for the new file name.
    const archived = page.waitForRequest((request) =>
      request.url().endsWith('/sprawozdania/2021-sprawozdanie-z-dzialalnosci.pdf'),
    );
    await page
      .goto('/sprawozdania/2021_Roczne_sprawozdanie_z_dzialalnosci_fundacji.pdf')
      .catch(() => undefined);
    await archived;
  });

  test('an unknown address still shows the "not found" page', async ({ page }) => {
    const response = await page.goto('/nie-istnieje/');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
