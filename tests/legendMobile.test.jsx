// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { Legend } from '../src/components/panel/Legend.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let host;
let root;

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  localStorage.clear();
});

async function renderAt(width) {
  window.matchMedia = () => ({ matches: width <= 640 });
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root.render(<Legend />));
  return host.querySelector('.map-legend');
}

it('starts closed at phone width and open at tablet width', async () => {
  localStorage.clear();
  expect((await renderAt(390)).open).toBe(false);
  await act(async () => root.unmount());
  host.remove();
  root = null;
  localStorage.clear();
  expect((await renderAt(768)).open).toBe(true);
});
