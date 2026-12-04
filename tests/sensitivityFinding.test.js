import { expect, it } from 'vitest';
import { sensitivityFinding } from '../src/lib/sensitivityFinding.js';
import { routeView, withRouteFits } from '../src/lib/routeMetrics.js';
import listings from '../public/data/listings.json';
import towns from '../public/data/sundown.json';
import routes from '../public/data/routes.json';

it('describes the actual sensitivity results for each drive', () => {
  const placedListings = withRouteFits(listings, routes);
  const placedTowns = withRouteFits(towns, routes);
  const sentences = routes.map((route) => sensitivityFinding(route.name, [5, 10, 25].map((distance) =>
    routeView(placedListings, placedTowns, route.id, distance).gap.miles)));
  expect(sentences[0]).toContain('stays 304 miles');
  expect(sentences[1]).toContain('shrinks by 24 miles');
  expect(sentences[2]).toContain('shrinks by 7 miles');
});
