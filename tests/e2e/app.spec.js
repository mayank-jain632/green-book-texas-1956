import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BREAKPOINTS = [320, 375, 768, 1024, 1440, 1920];

async function openApp(page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue to the map' }).click();
  await expect(page.locator('.leaflet-marker-icon').first()).toBeVisible();
}

test('shows the content note before the map', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('dialog', { name: 'Content note' })).toBeVisible();
  await expect(page.getByText('racial violence and exclusion')).toBeVisible();
});

test('background opens first, collapses for a drive, and sources remain linked', async ({ page }) => {
  await openApp(page);
  const background = page.locator('details.background');
  await expect(background).toHaveAttribute('open', '');
  await expect(background.getByText(/Victor H. Green, a Harlem postal carrier/)).toBeVisible();
  await page.getByLabel(/Houston to Orange/).check();
  await expect(background).not.toHaveAttribute('open', '');
  await background.locator('summary').click();
  await expect(background.getByText(/Gaps on this map show where the Green Book listed nothing/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Sources' })).toBeVisible();
  await expect(page.locator('.sources a[href*="digitalcollections.nypl.org"]')).toHaveCount(1);
});

test('route selection reports the longest gap with both bracketing listings', async ({ page }) => {
  await openApp(page);
  await page.getByLabel(/Houston to Orange/).check();
  const results = page.getByRole('region', { name: 'Houston to Orange' });
  await expect(results.getByText(/Longest stretch with no Green Book listing within 10 miles/)).toBeVisible();
  await expect(results.getByText(/84 miles/)).toBeVisible();
  await expect(results.locator('.result-card > p', { hasText: 'Distance along today’s road between these two listed places' })).toBeVisible();
  await expect(results.getByRole('link', { name: 'Vidor' })).toBeVisible();
});

test('route strip has ordered text and links focused stops to map markers', async ({ page }) => {
  await openApp(page);
  await page.getByLabel(/El Paso to Dallas/).check();
  const strip = page.locator('.route-strip');
  await expect(strip.locator('.route-strip-ends span').first()).toHaveText('El Paso');
  await expect(strip.locator('.route-strip-ends span').last()).toHaveText('Dallas');
  await strip.getByText('Stops in order as text').click();
  await expect(strip.locator('ol li').first()).toBeVisible();
  await strip.locator('.strip-stop').first().focus();
  await expect(page.locator('.marker-icon.is-highlighted').first()).toBeVisible();
});

test('second gap appears on the strip and map while Midland markers remain separate', async ({ page }) => {
  await openApp(page);
  await page.getByLabel(/El Paso to Dallas/).check();
  await expect(page.locator('.second-gap-note')).toContainText('298 miles, Midland to Fort Worth');
  await expect(page.locator('.route-strip-second-gap')).toBeVisible();
  const nextLine = page.locator('.leaflet-overlay-pane path[stroke="#d7975e"]');
  await expect(nextLine).toHaveCount(1);
  await expect(nextLine).toHaveAttribute('stroke-width', '4');
  await expect(nextLine).toHaveAttribute('stroke-dasharray', '10 8');
  const badge = page.locator('.leaflet-marker-icon[title="1 Green Book listings in Midland, approximate (city)"]');
  const dot = page.locator('.leaflet-marker-icon[title*="King Sandwich Restaurant, Midland"]');
  const [badgeBox, dotBox] = await Promise.all([badge.boundingBox(), dot.boundingBox()]);
  const badgeCenter = { x: badgeBox.x + badgeBox.width / 2, y: badgeBox.y + badgeBox.height / 2 };
  const dotCenter = { x: dotBox.x + dotBox.width / 2, y: dotBox.y + dotBox.height / 2 };
  expect(Math.hypot(badgeCenter.x - dotCenter.x, badgeCenter.y - dotCenter.y)).toBeGreaterThanOrEqual(34);
  const leader = page.locator('.leaflet-overlay-pane path[stroke="#1f5d3a"][stroke-width="2"]');
  expect(await leader.count()).toBeGreaterThan(0);
  await expect(leader.first()).toHaveAttribute('d', /^M.+L.+/);
});

for (const [width, height] of [[1440, 900], [768, 1024]]) {
  test(`open map key fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openApp(page);
    const key = page.locator('.map-legend');
    if (!(await key.evaluate((element) => element.open))) await key.locator('summary').click();
    await expect(key).toHaveAttribute('open', '');
    const dimensions = await key.evaluate((element) => ({ client: element.clientHeight, scroll: element.scrollHeight }));
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
  });
}

test('map key can be collapsed and remembers that choice', async ({ page }) => {
  await openApp(page);
  const key = page.locator('.map-legend');
  await expect(key).toHaveAttribute('open', '');
  await key.getByText('Map key').click();
  await expect(key).not.toHaveAttribute('open', '');
  await page.reload();
  await expect(page.locator('.map-legend')).not.toHaveAttribute('open', '');
});

test('changing the buffer updates the counts', async ({ page }) => {
  await openApp(page);
  await page.getByLabel(/Houston to Orange/).check();
  const results = page.getByRole('region', { name: 'Houston to Orange' });
  await expect(results.getByText(/15 listings in/)).toBeVisible();
  await results.getByText('Fine tune: 10 miles').click();
  await page.locator('#buffer').fill('3');
  await expect(results.getByText(/within 3 miles/).first()).toBeVisible();
  await expect(results.getByText(/15 listings in/)).toHaveCount(0);
});

test('a sundown marker opens by keyboard and links to its source entry', async ({ page }) => {
  await openApp(page);
  const marker = page.locator('.leaflet-marker-icon[title*="Vidor"]').first();
  await marker.focus();
  await page.keyboard.press('Enter');
  const popup = page.locator('.leaflet-popup');
  await expect(popup.locator('a[href="https://justice.tougaloo.edu/sundowntown/vidor-tx/"]')).toHaveAttribute(
    'href',
    'https://justice.tougaloo.edu/sundowntown/vidor-tx/',
  );
});

test('phone popup heading clears controls and hides marker tooltips', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openApp(page);
  await page.getByLabel(/Houston to Orange/).check();
  await expect(page.locator('.result-card .big-number')).toHaveText('84 miles');
  await page.waitForTimeout(700);
  await page.locator('.texas-map').evaluate((container) => {
    container.travelMap.setView([30.13, -94.02], 12, { animate: false });
  });
  const marker = page.locator('.leaflet-marker-icon[title*="Vidor"]').first();
  await expect(marker).toHaveAttribute('title', /^Vidor: sundown database entry/);
  await marker.focus();
  await page.keyboard.press('Enter');
  const popup = page.locator('.leaflet-popup');
  const heading = popup.getByText('Later research, not information a 1956 traveler had');
  await expect(heading).toBeVisible();
  await expect(page.locator('.reset-view')).toBeHidden();
  await expect(page.locator('.leaflet-tooltip:visible')).toHaveCount(0);
  const [headingBox, mapBox] = await Promise.all([heading.boundingBox(), page.locator('.map-area').boundingBox()]);
  expect(headingBox.y).toBeGreaterThanOrEqual(mapBox.y);
});

test('a listing popup shows the location quality flag', async ({ page }) => {
  await openApp(page);
  await page.locator('.leaflet-marker-icon[title*="Hotel Theresa"]').first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.leaflet-popup').getByText(/Location: address match/).first()).toBeVisible();
});

test('the layer view can show only the 1956 information', async ({ page }) => {
  await openApp(page);
  await page.getByLabel('Only what a 1956 traveler could have had').check();
  await expect(page.locator('.leaflet-marker-icon[title*="sundown"]')).toHaveCount(0);
  await expect(page.locator('.leaflet-marker-icon[title*="Green Book"]').first()).toBeVisible();
});

test('the page never uses the word "safe"', async ({ page }) => {
  await openApp(page);
  await page.getByLabel(/El Paso to Dallas/).check();
  expect(await page.locator('body').innerText()).not.toMatch(/\bsafe(ly|r|st)?\b/i);
});

test('has no automatically detectable accessibility violations', async ({ page }) => {
  await openApp(page);
  await page.getByLabel(/Houston to Dallas/).check();
  const results = await new AxeBuilder({ page }).exclude('.leaflet-tile-pane').analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});

for (const width of BREAKPOINTS) {
  test(`has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openApp(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

for (const width of [390, 768]) {
  test(`drive controls and content note fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const note = page.getByRole('dialog', { name: 'Content note' });
    const noteBox = await note.boundingBox();
    expect(noteBox.x).toBeGreaterThanOrEqual(0);
    expect(noteBox.x + noteBox.width).toBeLessThanOrEqual(width);
    await note.getByRole('button', { name: 'Continue to the map' }).click();
    await expect(page.locator('.map-area')).toBeVisible();
    await page.getByLabel(/Houston to Orange/).check();
    await expect(page.locator('.result-card .big-number')).toHaveText('84 miles');
    await expect(page.locator('.route-strip')).toBeVisible();
    await expect(page.getByText('How far off the road would a traveler go for a listing?')).toBeVisible();
    await expect(page.locator('.map-legend')).not.toHaveAttribute('open', '');
  });
}

test('map and panel fill the viewport after resizing across desktop, tablet and phone', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openApp(page);

  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [1024, 768],
    [390, 844],
    [844, 390],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await expect.poll(async () => page.locator('.layout').evaluate((el) => el.getBoundingClientRect().height))
      .toBeGreaterThan(height - 2);
    const bounds = await page.evaluate(() => {
      const rect = (selector) => {
        const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect();
        return { x, y, width, height };
      };
      const layout = rect('.layout');
      const panel = rect('.panel');
      const area = rect('.map-area');
      const map = rect('.texas-map');
      return { layout, panel, area, map };
    });
    expect(bounds.layout.height).toBeLessThanOrEqual(height + 2);
    expect(bounds.layout.y + bounds.layout.height).toBeGreaterThanOrEqual(height - 2);
    expect(bounds.panel.height + bounds.area.height).toBeGreaterThanOrEqual(height - 2);
    expect(bounds.map.height).toBeGreaterThanOrEqual(bounds.area.height - 2);
    expect(bounds.map.height).toBeGreaterThan(height * 0.4);
  }
});
