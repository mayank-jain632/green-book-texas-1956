import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { cityBadgeLeader, cityBadgeOffsets } from '../src/lib/cityBadgeOffsets.js';
import { clusterPlaces } from '../src/lib/clusterPlaces.js';
import { splitByQuality } from '../src/lib/groupListings.js';

const listings = JSON.parse(readFileSync('public/data/listings.json', 'utf8'));
const { placed, groups } = splitByQuality(listings);
const mixedTowns = groups.filter((group) => placed.some((listing) => listing.city === group.city));

it('keeps the Midland address dot separate from its town-center badge', () => {
  const group = groups.find((item) => item.city === 'Midland');
  const address = placed.find((item) => item.city === 'Midland');
  const project = (place) => ({ x: 190 + (place.lon - group.lon) * 50, y: 180 + (place.lat - group.lat) * 50 });
  const clusters = clusterPlaces([address], project);
  const [offset] = cityBadgeOffsets([group], clusters, project, { x: 390, y: 360 });
  const badge = project(group);
  const dot = project(clusters[0]);
  expect(offset).not.toEqual({ x: 0, y: 0 });
  expect(Math.hypot(badge.x + offset.x - dot.x, badge.y + offset.y - dot.y)).toBeGreaterThanOrEqual(34);
});

it('draws a leader from the true town center to the shifted badge', () => {
  const group = { lat: 31.9, lon: -102.1 };
  const project = () => ({ x: 100, y: 200 });
  const unproject = ({ x, y }) => [y / 10, x / 10];
  expect(cityBadgeLeader(group, { x: 42, y: -10 }, project, unproject))
    .toEqual([[31.9, -102.1], [19, 14.2]]);
  expect(cityBadgeLeader(group, { x: 0, y: 0 }, project, unproject)).toBeNull();
});

it('checks every town with both location qualities at phone and desktop scales', () => {
  expect(mixedTowns.map((group) => group.city)).toHaveLength(10);
  for (const [width, height, scale] of [[390, 500, 25], [900, 700, 50], [900, 700, 90]]) {
    const project = (place) => ({ x: width / 2 + (place.lon + 99) * scale, y: height / 2 - (place.lat - 31) * scale });
    const clusters = clusterPlaces(placed, project, 38);
    const offsets = cityBadgeOffsets(groups, clusters, project, { x: width, y: height });
    for (const [index, group] of groups.entries()) {
      const center = project(group);
      if (center.x < 20 || center.x > width - 20 || center.y < 20 || center.y > height - 20) continue;
      const colliding = clusters.filter((cluster) => {
        const dot = project(cluster);
        const radius = cluster.members.length > 1 ? 19 : 12;
        return Math.hypot(center.x - dot.x, center.y - dot.y) < 18 + radius + 4;
      });
      if (!colliding.length) continue;
      const badge = { x: center.x + offsets[index].x, y: center.y + offsets[index].y };
      for (const cluster of clusters) {
        const dot = project(cluster);
        const radius = cluster.members.length > 1 ? 19 : 12;
        expect(Math.hypot(badge.x - dot.x, badge.y - dot.y)).toBeGreaterThanOrEqual(18 + radius + 4);
      }
    }
  }
});
