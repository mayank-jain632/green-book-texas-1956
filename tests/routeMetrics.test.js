import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { cumulativeMiles, routeView, sliceRoute, withRouteFits } from '../src/lib/routeMetrics.js';

const load = (name) => JSON.parse(readFileSync(`public/data/${name}.json`, 'utf8'));
const routes = load('routes');
const listings = load('listings');
const sundown = load('sundown');
const projectedListings = withRouteFits(listings, routes);
const projectedTowns = withRouteFits(sundown, routes);

const parseSummary = () => {
  const [header, ...rows] = readFileSync('data/route_summary.csv', 'utf8').trim().split('\n');
  const keys = header.split(',');
  return rows.map((row) => {
    const cells = row.match(/("[^"]*"|[^,]*)(,|$)/g).map((c) => c.replace(/,$/, '').replace(/^"|"$/g, ''));
    return Object.fromEntries(keys.map((k, i) => [k, cells[i]]));
  });
};

describe('routeView', () => {
  it('matches the Python reference table at the default 10 mile buffer', () => {
    const summary = parseSummary();
    expect(summary).toHaveLength(3);
    for (const row of summary) {
      const route = routes.find((r) => r.name === row.route);
      const view = routeView(projectedListings, projectedTowns, route.id, 10);
      expect(view.listings).toHaveLength(Number(row.listings_in_buffer));
      expect(view.towns).toHaveLength(Number(row.sundown_entries_in_buffer));
      expect(view.gap.miles).toBeCloseTo(Number(row.longest_gap_miles), 0);
    }
  });

  it('finds the next-longest consecutive listing gap at each distance', () => {
    const expected = {
      'el-paso-dallas': [[298, 'Midland', 'Fort Worth'], [298, 'Midland', 'Fort Worth'], [298, 'Midland', 'Fort Worth']],
      'houston-dallas': [[52, 'Corsicana', 'Dallas'], [52, 'Corsicana', 'Dallas'], [27, 'Corsicana', 'Waxahachie']],
      'houston-orange': [[23, 'Beaumont', 'Orange'], [23, 'Beaumont', 'Orange'], [21, 'Port Arthur', 'Orange']],
    };
    for (const route of routes) {
      for (const [index, buffer] of [5, 10, 25].entries()) {
        const view = routeView(projectedListings, projectedTowns, route.id, buffer);
        const [miles, from, to] = expected[route.id][index];
        expect(Math.round(view.secondGap.miles)).toBe(miles);
        expect([view.secondGap.from.city, view.secondGap.to.city]).toEqual([from, to]);
        expect(view.secondGap.miles).toBeLessThanOrEqual(view.gap.miles);
        const fromIndex = view.listings.findIndex((listing) => listing.id === view.secondGap.from.id);
        expect(view.listings[fromIndex + 1].id).toBe(view.secondGap.to.id);
      }
    }
  });

  it('never loses listings when the buffer grows', () => {
    const small = routeView(projectedListings, projectedTowns, 'houston-orange', 3);
    const large = routeView(projectedListings, projectedTowns, 'houston-orange', 50);
    expect(large.listings.length).toBeGreaterThanOrEqual(small.listings.length);
  });

  it('reports no gap when fewer than two listings are in the buffer', () => {
    const view = routeView(projectedListings, projectedTowns, 'houston-orange', 0);
    expect(view.gap.miles).toBeNull();
    expect(view.secondGap.miles).toBeNull();
  });

  it('sorts flagged towns by position along the route', () => {
    const { towns } = routeView(projectedListings, projectedTowns, 'houston-orange', 10);
    const along = towns.map((t) => t.route_fit['houston-orange'][1]);
    expect([...along].sort((a, b) => a - b)).toEqual(along);
  });

  it('does not mutate its inputs', () => {
    const before = JSON.stringify(listings);
    withRouteFits(listings, routes);
    expect(JSON.stringify(listings)).toBe(before);
  });

  it('has an off-road distance for every place through the 50 mile setting', () => {
    for (const place of [...projectedListings, ...projectedTowns]) {
      for (const route of routes) expect(place.route_fit[route.id]).toHaveLength(2);
    }
  });
});

describe('sliceRoute', () => {
  const route = routes.find((r) => r.id === 'houston-orange');
  const cumulative = cumulativeMiles(route.coordinates);

  it('computes a total length near the stored length', () => {
    expect(cumulative.at(-1)).toBeCloseTo(route.length_miles, 0);
  });

  it('returns a sub-line between two positions', () => {
    const part = sliceRoute(route.coordinates, cumulative, 20, 40);
    expect(part.length).toBeGreaterThan(1);
    expect(part.length).toBeLessThan(route.coordinates.length);
    expect(part[0]).not.toEqual(part[1]);
    expect(part.at(-1)).not.toEqual(part.at(-2));
  });

  it('includes the exact start and end of a short shaded stretch', () => {
    expect(sliceRoute([[0, 0], [10, 0]], [0, 100], 20, 40)).toEqual([[0, 2], [0, 4]]);
  });
});
