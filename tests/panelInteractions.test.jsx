// @vitest-environment jsdom
import { act, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { Panel } from '../src/components/panel/Panel.jsx';
import { routeView, withRouteFits } from '../src/lib/routeMetrics.js';
import listings from '../public/data/listings.json';
import sundown from '../public/data/sundown.json';
import routes from '../public/data/routes.json';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const allListings = withRouteFits(listings, routes);
const allTowns = withRouteFits(sundown, routes);
let host;
let root;

function Harness() {
  const [routeId, setRouteId] = useState('');
  const [buffer, setBuffer] = useState(10);
  const [layers, setLayers] = useState({ listings: true, towns: true });
  const [aboutOpen, setAboutOpen] = useState(false);
  const [highlightedIds, setHighlightedIds] = useState([]);
  const route = routes.find((r) => r.id === routeId) || null;
  const view = useMemo(() => route ? routeView(allListings, allTowns, route.id, buffer) : {
    listings: [], towns: [], gap: { miles: null, from: null, to: null },
  }, [route, buffer]);
  return <Panel routes={routes} route={route} view={view} layers={layers} onLayers={setLayers}
    routeId={routeId} onRoute={setRouteId} buffer={buffer} onBuffer={setBuffer}
    highlightedIds={highlightedIds} onHighlight={setHighlightedIds} allListings={allListings}
    allTowns={allTowns} aboutOpen={aboutOpen} onAboutToggle={(event) => setAboutOpen(event.currentTarget.open)} />;
}

beforeEach(async () => {
  window.matchMedia = () => ({ matches: true });
  Element.prototype.scrollTo = () => {};
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root.render(<Harness />));
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
});

it('updates the result when a drive and distance are selected', async () => {
  expect(host.textContent).toContain('Pick a drive to see how distance changes the result.');
  const drive = [...host.querySelectorAll('input[name="route"]')].find((input) =>
    input.closest('label').textContent.includes('Houston to Orange'));
  await act(async () => drive.click());
  expect(host.querySelector('.big-number').textContent).toBe('84 miles');
  expect(host.querySelector('.second-gap-note').textContent).toContain('23 miles, Beaumont to Orange');
  expect(host.querySelector('.second-gap-note').textContent).toContain('1 town has Green Book listings within 10 miles of the drive: Beaumont');
  expect(host.querySelector('.big-number').nextElementSibling.classList.contains('result-brackets')).toBe(true);
  expect(host.querySelector('.route-strip-second-gap')).not.toBeNull();
  expect(host.querySelector('.result-brackets').textContent).toMatch(/^From Houston to Beaumont/);
  expect(host.querySelector('.result-brackets').textContent).not.toContain('Hotel');
  expect(host.querySelector('.route-strip')).not.toBeNull();
  expect(host.querySelector('.era-key').textContent).toContain('1956 Green Book listings');
  expect(host.querySelector('.era-key').textContent).toContain('Later sundown town research');
  expect(host.querySelectorAll('.strip-group').length).toBeGreaterThan(0);
  const preset = [...host.querySelectorAll('input[name="buffer-preset"]')].find((input) =>
    input.closest('label').textContent.includes('25 miles'));
  await act(async () => preset.click());
  expect(host.querySelector('.big-number').textContent).toBe('77 miles');
  expect(host.querySelector('.second-gap-note').textContent).toContain('21 miles, Port Arthur to Orange');
  expect(host.querySelector('.second-gap-note').textContent).toContain('2 towns have Green Book listings within 25 miles of the drive: Port Arthur and Beaumont');
  expect(host.textContent).toContain('within 25 miles');
});

it('keeps drive, layer choice, and About controls in the keyboard path', async () => {
  const drive = host.querySelector('input[name="route"]');
  const layer = host.querySelector('input[name="view"]');
  const about = host.querySelector('#about-data summary');
  expect(drive.type).toBe('radio');
  expect(layer.type).toBe('radio');
  drive.focus();
  expect(document.activeElement).toBe(drive);
  layer.focus();
  expect(document.activeElement).toBe(layer);
  about.focus();
  expect(document.activeElement).toBe(about);
  await act(async () => about.click());
  expect(host.querySelector('#about-data').open).toBe(true);
  expect(host.querySelector('.export-view button').textContent).toContain('Save this view as an image');
});
