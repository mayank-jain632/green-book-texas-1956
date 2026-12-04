import { expect, it } from 'vitest';
import { groupStripStops } from '../src/lib/stripGroups.js';
import { routeView, withRouteFits } from '../src/lib/routeMetrics.js';
import routes from '../public/data/routes.json';
import listings from '../public/data/listings.json';
import towns from '../public/data/sundown.json';

const projectedListings = withRouteFits(listings, routes);
const projectedTowns = withRouteFits(towns, routes);

it('preserves every stop when grouping all drives at 5, 10, and 25 miles', () => {
  for (const route of routes) {
    for (const distance of [5, 10, 25]) {
      const view = routeView(projectedListings, projectedTowns, route.id, distance);
      const stops = [
        ...view.listings.map((place) => ({ id: place.id, type: 'listing', mile: place.route_fit[route.id][1] })),
        ...view.towns.map((place) => ({ id: place.id, type: 'town', mile: place.route_fit[route.id][1] })),
      ];
      const groups = groupStripStops(stops, route.length_miles, 320);
      expect(groups.flat().map((stop) => stop.id).sort()).toEqual(stops.map((stop) => stop.id).sort());
      for (const group of groups) expect(new Set(group.map((stop) => stop.type)).size).toBe(1);
    }
  }
});
