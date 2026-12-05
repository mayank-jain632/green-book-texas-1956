import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const GREEN = [31, 93, 58];
const BRICK = [138, 42, 29];
const PAPER = [242, 239, 230];
const INK = [29, 26, 22];

test('exported drive PNG keeps marker fills, rings, outlines, and counts', async ({ page }) => {
  test.setTimeout(90000);
  const tile = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=', 'base64');
  await page.route('https://*.tile.openstreetmap.fr/**', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: tile }));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue to the map' }).click();
  await page.getByLabel(/El Paso to Dallas/).check();
  await page.getByLabel('25 miles', { exact: true }).check();
  await expect(page.locator('.result-card .big-number')).toHaveText('304 miles');
  await expect(page.locator('.leaflet-tile-loaded').first()).toBeVisible();

  const positions = await page.evaluate(() => {
    const map = document.querySelector('.map-area').getBoundingClientRect();
    const kinds = {
      listing: '.mk-listing',
      cluster: '.mk-cluster-listing',
      city: '.mk-city',
      probable: '.mk-town-half',
    };
    return Object.fromEntries(Object.entries(kinds).map(([kind, selector]) => {
      const shape = [...document.querySelectorAll(selector)].find((node) => {
        const marker = node.closest('.marker-icon');
        const rect = marker.getBoundingClientRect();
        return rect.left >= map.left && rect.right <= map.right && rect.top >= map.top && rect.bottom <= map.bottom
          && (kind !== 'city' || Number(getComputedStyle(marker).opacity) > 0.9);
      });
      if (!shape) return [kind, null];
      const rect = shape.closest('.marker-icon').getBoundingClientRect();
      return [kind, { x: rect.left - map.left, y: rect.top - map.top }];
    }));
  });
  for (const position of Object.values(positions)) expect(position).not.toBeNull();

  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save this view as an image' }).click();
  const download = await downloadEvent;
  const png = await readFile(await download.path());
  const samples = await page.evaluate(async ({ base64, positions }) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const pixel = (kind, dx, dy) => {
      const pos = positions[kind];
      const x = Math.round(40 + (pos.x + dx) * 2);
      const y = Math.round(40 + (pos.y + dy) * 2);
      return [...ctx.getImageData(x, y, 1, 1).data].slice(0, 3);
    };
    const region = (kind, left, top, width, height) => {
      const pixels = [];
      for (let y = top; y < top + height; y += 1) {
        for (let x = left; x < left + width; x += 1) pixels.push(pixel(kind, x, y));
      }
      return pixels;
    };
    return {
      listing: pixel('listing', 12, 12),
      cluster: region('cluster', 0, 0, 36, 36),
      city: region('city', 2, 2, 32, 32),
      probableLeft: pixel('probable', 10, 16),
      probableRight: pixel('probable', 22, 16),
    };
  }, { base64: png.toString('base64'), positions });
  const near = (actual, expected) => actual.every((channel, index) => Math.abs(channel - expected[index]) < 35);
  expect(near(samples.listing, GREEN)).toBe(true);
  expect(samples.cluster.some(([red, green, blue]) => green > red + 8 && green > blue + 8)).toBe(true);
  expect(samples.cluster.some((pixel) => near(pixel, [255, 255, 255]))).toBe(true);
  expect(samples.city.some((pixel) => near(pixel, GREEN))).toBe(true);
  expect(samples.city.some((pixel) => near(pixel, PAPER))).toBe(true);
  expect(samples.city.some((pixel) => near(pixel, INK))).toBe(true);
  expect(near(samples.probableLeft, BRICK)).toBe(true);
  expect(near(samples.probableRight, PAPER)).toBe(true);
});
