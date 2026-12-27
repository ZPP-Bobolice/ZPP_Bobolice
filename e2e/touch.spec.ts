import { expect, test, type Page } from '@playwright/test';

/** Real touch input through the browser, so native scrolling takes part too. */
async function touch(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type: string, touchPoints: { x: number; y: number; id?: number }[]) =>
    cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints });
  return {
    start: (...points: { x: number; y: number; id?: number }[]) => send('touchStart', points),
    move: (...points: { x: number; y: number; id?: number }[]) => send('touchMove', points),
    end: () => send('touchEnd', []),
  };
}

async function centre(page: Page, selector: string) {
  const locator = page.locator(selector);
  await locator.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const box = (await locator.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test.describe('gallery pictures', () => {
  const current = 'app-gallery app-gallery-slide:not([aria-hidden])';

  test('show a loading state, then fetch both neighbours ahead', async ({ page }) => {
    let release = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    await page.route(/images\/gallery\/.*\.webp$/, async (route) => {
      await gate;
      await route.continue();
    });
    await page.goto('/');
    await centre(page, 'app-gallery .stage');

    await expect(page.locator(current).getByText('Wczytywanie zdjęcia…')).toBeVisible();
    await expect(page.locator('app-gallery app-gallery-slide')).toHaveCount(1);
    release();
    await expect(page.locator('app-gallery app-gallery-slide')).toHaveCount(3);
    await expect(page.locator('app-gallery ui-spinner')).toHaveCount(0);
    const loaded = await page
      .locator('app-gallery app-gallery-slide img')
      .evaluateAll((images) => images.map((img) => (img as HTMLImageElement).naturalWidth > 0));
    expect(loaded).toEqual([true, true, true]);
  });

  for (const place of ['app-gallery', 'app-gallery-lightbox']) {
    test(`follow the finger and glide to the next one in ${place}`, async ({ page, isMobile }) => {
      test.skip(!isMobile, 'touch only');
      await page.goto('/');
      const middle = await centre(page, 'app-gallery .stage');
      if (place === 'app-gallery-lightbox') {
        await page.getByRole('button', { name: 'Powiększ zdjęcie' }).click();
      }
      const slides = page.locator(`${place} app-gallery-slide`);
      await expect(slides).toHaveCount(3);
      const x = async (n: number) => Math.round((await slides.nth(n).boundingBox())!.x);
      const width = Math.round((await slides.first().boundingBox())!.width);
      const caption = page.locator(`${place} .caption`);

      const finger = await touch(page);
      await finger.start(middle);
      for (const dx of [20, 60, 120]) await finger.move({ ...middle, x: middle.x - dx });
      await expect.poll(async () => Math.abs((await x(1)) + 120)).toBeLessThanOrEqual(16);
      expect(Math.abs((await x(2)) - (await x(1)) - width)).toBeLessThanOrEqual(1);
      await expect(caption).toContainText('Zdjęcie 1 z 18');
      await finger.end();
      await expect(caption).toContainText('Zdjęcie 2 z 18');
      await expect.poll(() => x(1)).toBe(0);

      // Abandoned: a small, slow drag returns to the same picture.
      await finger.start(middle);
      await finger.move({ ...middle, x: middle.x + 30 });
      await page.waitForTimeout(300);
      await finger.end();
      await expect.poll(() => x(1)).toBe(0);
      await expect(caption).toContainText('Zdjęcie 2 z 18');
    });
  }
});

test.describe('map', () => {
  const pixel = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    'base64',
  );
  /** Zoom levels of the tiles requested so far. */
  let zooms: number[];

  test.beforeEach(async ({ page }) => {
    zooms = [];
    await page.route('https://tile.openstreetmap.org/**', (route) => {
      zooms.push(Number(new URL(route.request().url()).pathname.split('/')[1]));
      return route.fulfill({ contentType: 'image/png', body: pixel });
    });
    await page.goto('/');
    await page.locator('app-location-map').scrollIntoViewIfNeeded();
    await expect(page.getByRole('button', { name: 'Powiększ mapę' })).toBeVisible();
  });

  const pinX = async (page: Page) => (await page.locator('.map-pin').boundingBox())!.x;
  /** Measured in one go, because the page may still be scrolling. */
  const offsetInMap = (page: Page) =>
    page.locator('app-location-map').evaluate((map) => {
      const pin = map.querySelector('.map-pin')!;
      return pin.getBoundingClientRect().top - map.getBoundingClientRect().top;
    });

  test('one finger scrolls the page and shows the hint', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch only');
    const middle = await centre(page, 'app-location-map');
    const scrolled = await page.evaluate(() => window.scrollY);
    const pin = await offsetInMap(page);
    const finger = await touch(page);
    await finger.start(middle);
    for (const dy of [20, 60, 100, 140]) await finger.move({ ...middle, y: middle.y + dy });
    await expect(page.getByText('Użyj dwóch palców, aby przesunąć mapę')).toBeVisible();
    await finger.end();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(scrolled - 60);
    expect(Math.abs((await offsetInMap(page)) - pin)).toBeLessThan(2);
    await expect(page.getByText('Użyj dwóch palców, aby przesunąć mapę')).toBeHidden();
  });

  test('two fingers move and zoom the map, not the page', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch only');
    const middle = await centre(page, 'app-location-map');
    const scrolled = await page.evaluate(() => window.scrollY);
    const before = await pinX(page);
    const pair = (dx: number, spread: number) => [
      { x: middle.x - spread + dx, y: middle.y, id: 0 },
      { x: middle.x + spread + dx, y: middle.y, id: 1 },
    ];
    const fingers = await touch(page);
    await fingers.start(...pair(0, 40));
    for (const dx of [20, 40, 60, 80]) await fingers.move(...pair(dx, 40));
    await expect.poll(async () => (await pinX(page)) - before).toBeGreaterThan(50);
    for (const spread of [60, 80, 100]) await fingers.move(...pair(80, spread));
    await fingers.end();
    await expect.poll(() => Math.max(...zooms)).toBeGreaterThan(16);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);
  });

  test('the wheel scrolls the page; with Ctrl it zooms the map', async ({ page, isMobile }) => {
    test.skip(isMobile, 'mouse only');
    const middle = await centre(page, 'app-location-map');
    await page.mouse.move(middle.x, middle.y);
    const scrolled = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, -120);
    await expect(page.getByText(/z wciśniętym klawiszem Ctrl/)).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(scrolled);
    expect(new Set(zooms)).toEqual(new Set([16]));

    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -240);
    await page.keyboard.up('Control');
    await expect.poll(() => Math.max(...zooms)).toBeGreaterThan(16);
  });

  test('can be dragged with a mouse', async ({ page, isMobile }) => {
    test.skip(isMobile, 'mouse only');
    const middle = await centre(page, 'app-location-map');
    const before = await pinX(page);
    await page.mouse.move(middle.x, middle.y);
    await page.mouse.down();
    await page.mouse.move(middle.x + 100, middle.y, { steps: 5 });
    await page.mouse.up();
    await expect.poll(async () => (await pinX(page)) - before).toBeGreaterThan(80);
  });

  test('works with the keyboard', async ({ page }) => {
    await page.getByRole('region', { name: /^Mapa OpenStreetMap/ }).focus();
    const before = await pinX(page);
    await page.keyboard.press('ArrowRight');
    await expect.poll(async () => before - (await pinX(page))).toBeGreaterThan(40);
    await page.keyboard.press('Tab'); // attribution link: focus is not trapped
    await expect(page.locator('app-location-map').getByRole('link')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Powiększ mapę' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect.poll(() => Math.max(...zooms)).toBe(17);
  });
});
