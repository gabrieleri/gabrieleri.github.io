import { test, expect } from '@playwright/test';

const project = '/work/fantayoupong/';

test('desktop opens the canonical case study from the home links', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Gabriele Ricucci' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View FantaYouPong' })).toHaveAttribute('href', project);
  await page.getByRole('link', { name: 'Work', exact: true }).click();
  await page.getByRole('link', { name: 'Read the case study' }).click();
  await expect(page).toHaveURL(new RegExp(`${project}$`));
  await expect(page.getByRole('heading', { name: 'FantaYouPong', exact: true })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://gabrieleri.github.io${project}`);
});

test('mobile menu focuses its destination and works across routes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Menu' });
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
  await dialog.getByRole('link', { name: 'Work' }).press('Enter');
  await expect(page).toHaveURL(/#work$/);
  await expect(page.getByRole('heading', { name: 'Selected work' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Read the case study' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${project}$`));
  await menu.press('Enter');
  await expect(dialog.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/#contact');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.press('Enter');
  await dialog.getByRole('link', { name: 'About' }).press('Enter');
  await expect(page).toHaveURL(/\/#about$/);
});

test('mobile layout keeps the main action and content inside 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'View FantaYouPong' })).toBeInViewport();
  for (const route of ['/', project]) {
    await page.goto(route);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const headings = await page.getByRole('heading').all();
    expect(headings.length).toBeGreaterThan(1);
    await expect(headings[0]).toHaveAttribute('class', /display-act/);
  }
});

test('the architecture views and fallback work without scripts or motion', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  try {
    await page.goto(project);
    await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Work' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Product' })).toBeChecked();
    await page.getByRole('radio', { name: 'Product' }).press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'Data flow' })).toBeChecked();
    await expect(page.getByText('The participant app submits a lineup', { exact: false })).toBeVisible();
    await page.getByRole('radio', { name: 'Data flow' }).press('ArrowRight');
    await expect(page.getByRole('link', { name: 'Read the decision.' })).toBeVisible();
  } finally {
    await context.close();
  }
});

test('theme name is stable and the static release includes SEO endpoints', async ({ page, request }) => {
  await page.goto('/');
  const theme = page.getByRole('button', { name: 'Dark theme' });
  await theme.click();
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
  expect((await request.get('/missing-portfolio-route/')).status()).toBe(404);
  expect(await (await request.get('/sitemap-0.xml')).text()).toContain(`https://gabrieleri.github.io${project}`);
  expect(await (await request.get('/robots.txt')).text()).toContain('/sitemap-index.xml');
  expect((await request.get('/social/fantayoupong.jpg')).ok()).toBe(true);
});

test('the mobile contact action copies the displayed address and announces success', async ({ context, page }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#contact');
  const address = page.locator('a[href^="mailto:"]');
  await page.getByRole('button', { name: 'Copy email' }).click();
  await expect(page.getByRole('status')).toHaveText('Email copied.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await address.textContent());
});
