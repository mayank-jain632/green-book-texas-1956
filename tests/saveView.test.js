// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { saveViewImage } from '../src/lib/saveView.js';
import { toCanvas } from 'html-to-image';

vi.mock('html-to-image', () => ({ toCanvas: vi.fn(async (node) => ({
  width: node.classList.contains('map-area') ? 800 : 400,
  height: node.classList.contains('map-area') ? 600 : 750,
})) }));

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

it('composes the map and result with attribution and limits in the PNG footer', async () => {
  document.body.innerHTML = '<main class="map-area"></main><div class="result-card"></div>';
  const ctx = {
    fillRect: vi.fn(), drawImage: vi.fn(), fillText: vi.fn(),
    measureText: vi.fn((text) => ({ width: text.length * 9 })),
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done) => done(new Blob(['png'], { type: 'image/png' })));
  URL.createObjectURL = vi.fn(() => 'blob:test');
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  await saveViewImage();
  expect(toCanvas).toHaveBeenCalledTimes(2);
  expect(ctx.drawImage).toHaveBeenCalledTimes(2);
  const footer = ctx.fillText.mock.calls.map(([line]) => line).join(' ');
  expect(footer).toContain('Limits: locations are approximate');
  expect(footer).toContain('State outlines: U.S. Census Bureau');
  expect(footer).toContain('Listings: NYPL');
});

it('closes overlays during capture, restores them, and requests the full result height', async () => {
  document.body.innerHTML = '<main class="map-area"><div class="texas-map"></div></main><div class="result-card"></div>';
  const result = document.querySelector('.result-card');
  Object.defineProperty(result, 'scrollHeight', { value: 920 });
  vi.spyOn(result, 'getBoundingClientRect').mockReturnValue({ height: 700 });
  let popupOpen = true;
  let tooltipOpen = true;
  const layer = {
    getPopup: () => ({ isOpen: () => popupOpen }),
    getTooltip: () => ({ isOpen: () => tooltipOpen }),
    closePopup: () => { popupOpen = false; },
    closeTooltip: () => { tooltipOpen = false; },
    openPopup: () => { popupOpen = true; },
    openTooltip: () => { tooltipOpen = true; },
  };
  document.querySelector('.texas-map').travelMap = { eachLayer: (visit) => { visit(layer); visit({ getPopup: () => undefined }); } };
  toCanvas.mockImplementation(async (node) => {
    expect(popupOpen).toBe(false);
    expect(tooltipOpen).toBe(false);
    return { width: node === result ? 400 : 800, height: node === result ? 1844 : 600 };
  });
  const ctx = {
    fillRect: vi.fn(), drawImage: vi.fn(), fillText: vi.fn(),
    measureText: vi.fn((text) => ({ width: text.length * 9 })),
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done) => done(new Blob(['png'], { type: 'image/png' })));
  URL.createObjectURL = vi.fn(() => 'blob:test');
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  await saveViewImage();
  expect(toCanvas.mock.calls[1][1].height).toBe(928);
  expect(popupOpen).toBe(true);
  expect(tooltipOpen).toBe(true);
  expect(ctx.drawImage).toHaveBeenCalledTimes(2);
});
