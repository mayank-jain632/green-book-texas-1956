// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from '../src/App.jsx';

vi.mock('../src/components/ContentNote.jsx', () => ({ ContentNote: () => null }));
vi.mock('../src/components/map/TexasMap.jsx', () => ({ TexasMap: () => <div className="texas-map" /> }));
vi.mock('../src/hooks/useDataset.js', async () => {
  const [listings, sundown, routes] = await Promise.all([
    import('../public/data/listings.json'),
    import('../public/data/sundown.json'),
    import('../public/data/routes.json'),
  ]);
  return { useDataset: () => ({ status: 'ready', data: {
    listings: listings.default, sundown: sundown.default, routes: routes.default,
  } }) };
});

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let host;
let root;

beforeEach(async () => {
  window.history.replaceState(null, '', '#miles=10&layers=both');
  window.matchMedia = () => ({ matches: true });
  Element.prototype.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root.render(<App />));
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
});

it('shares selected drive, distance, and layer choice in the URL', async () => {
  const drive = [...host.querySelectorAll('input[name="route"]')].find((input) =>
    input.closest('label').textContent.includes('Houston to Orange'));
  await act(async () => drive.click());
  expect(window.location.hash).toContain('drive=houston-orange');
  const distance = [...host.querySelectorAll('input[name="buffer-preset"]')].find((input) =>
    input.closest('label').textContent.includes('25 miles'));
  await act(async () => distance.click());
  expect(window.location.hash).toContain('miles=25');
  const research = [...host.querySelectorAll('input[name="view"]')].find((input) =>
    input.closest('label').textContent.includes('Only what later research'));
  await act(async () => research.click());
  expect(window.location.hash).toContain('layers=research');
  const copiedHash = window.location.hash;
  await act(async () => root.unmount());
  root = createRoot(host);
  window.history.replaceState(null, '', copiedHash);
  await act(async () => root.render(<App />));
  expect([...host.querySelectorAll('input[name="route"]')].find((input) => input.checked).closest('label').textContent).toContain('Houston to Orange');
  expect([...host.querySelectorAll('input[name="buffer-preset"]')].find((input) => input.checked).closest('label').textContent).toContain('25 miles');
  expect([...host.querySelectorAll('input[name="view"]')].find((input) => input.checked).closest('label').textContent).toContain('Only what later research');
});

it('opens the About panel from the persistent limits button', async () => {
  expect(host.querySelector('#about-data').open).toBe(false);
  await act(async () => host.querySelector('.map-caption').click());
  expect(host.querySelector('#about-data').open).toBe(true);
});
