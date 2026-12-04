// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { Legend } from '../src/components/panel/Legend.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let host;
let root;
let observer;

class TestResizeObserver {
  constructor(callback) { this.callback = callback; observer = this; }
  observe() {}
  disconnect() {}
  notify() { this.callback(); }
}

vi.stubGlobal('ResizeObserver', TestResizeObserver);
vi.stubGlobal('requestAnimationFrame', (callback) => setTimeout(callback, 0));
vi.stubGlobal('cancelAnimationFrame', clearTimeout);

const setWidth = (width) => Object.defineProperty(document.documentElement, 'clientWidth', {
  configurable: true,
  value: width,
});
const settle = async () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 10)); });

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  root = null;
  host = null;
  localStorage.clear();
});

async function renderAt(width) {
  setWidth(width);
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root.render(<Legend />));
  await settle();
  return host.querySelector('.map-legend');
}

it('starts closed below 900px even with an old shared expanded preference', async () => {
  localStorage.setItem('map-legend-open', '1');
  const legend = await renderAt(390);
  expect(legend.open).toBe(false);
  expect(legend.querySelector('summary').textContent).toBe('Map key');
});

it('stores phone and desktop choices separately and rechecks after a width change', async () => {
  const legend = await renderAt(1024);
  expect(legend.open).toBe(true);
  setWidth(768);
  await act(async () => observer.notify());
  await settle();
  expect(legend.open).toBe(false);
  await act(async () => legend.querySelector('summary').click());
  expect(legend.open).toBe(true);
  expect(localStorage.getItem('map-legend-open-phone')).toBe('1');
  setWidth(1024);
  await act(async () => observer.notify());
  await settle();
  expect(legend.open).toBe(true);
  expect(localStorage.getItem('map-legend-open-desktop')).toBe(null);
});
