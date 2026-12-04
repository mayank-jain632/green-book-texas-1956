import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { intermediateTownSentence, intermediateTowns } from '../src/lib/intermediateTowns.js';
import { routeView, withRouteFits } from '../src/lib/routeMetrics.js';

const load = (name) => JSON.parse(readFileSync(`public/data/${name}.json`, 'utf8'));
const routes = load('routes');
const listings = withRouteFits(load('listings'), routes);
const towns = withRouteFits(load('sundown'), routes);

it('counts only towns strictly between the endpoint towns at every preset distance', () => {
  const expected = {
    'el-paso-dallas': [['Midland', 'Fort Worth'], ['Midland', 'Fort Worth'], ['Midland', 'Fort Worth']],
    'houston-dallas': [['Corsicana'], ['Corsicana'], ['Mexia', 'Corsicana', 'Waxahachie']],
    'houston-orange': [['Beaumont'], ['Beaumont'], ['Port Arthur', 'Beaumont']],
  };
  for (const route of routes) {
    for (const [index, buffer] of [5, 10, 25].entries()) {
      const view = routeView(listings, towns, route.id, buffer);
      expect(intermediateTowns(route, view.listings)).toEqual(expected[route.id][index]);
      const sentence = intermediateTownSentence(route, view.listings, buffer);
      expect(sentence).toContain(`${expected[route.id][index].length} ${expected[route.id][index].length === 1 ? 'town has' : 'towns have'}`);
      expect(sentence).not.toContain(`: ${route.origin}`);
      expect(sentence).not.toContain(`and ${route.destination}.`);
    }
  }
});

it('handles no intervening town and lists no more than three names', () => {
  const route = { origin: 'Start', destination: 'End' };
  expect(intermediateTownSentence(route, [{ city: 'Start' }, { city: 'End' }], 10))
    .toBe('Between Start and End, no towns have Green Book listings within 10 miles of the drive.');
  expect(intermediateTownSentence(route, ['A', 'B', 'C', 'D'].map((city) => ({ city })), 10))
    .toBe('Between Start and End, 4 towns have Green Book listings within 10 miles of the drive.');
});
