// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { cityGroupIcon, clusterIcon, listingIcon, neutralTownIcon, townIcon } from '../src/components/map/markerIcons.js';

it('puts export colors and shapes directly in marker SVGs', () => {
  expect(listingIcon().options.html).toContain('fill="#1f5d3a"');
  expect(cityGroupIcon(3).options.html).toContain('stroke-dasharray="5 4"');
  expect(cityGroupIcon(3).options.html).toContain('fill="#1d1a16"');
  expect(townIcon('Probable').options.html).toContain('class="mk-town-half" fill="#8a2a1d"');
  expect(clusterIcon(6, 'listing').options.html).toContain('fill="white"');
});

it('moves a town-center badge without moving its mapped location', () => {
  const icon = cityGroupIcon(1, { x: 42, y: 0 });
  expect(icon.options.iconAnchor).toEqual([-24, 18]);
  expect(icon.options.popupAnchor).toEqual([42, -18]);
});

it('keeps off-route sundown markers smaller than on-route markers', () => {
  expect(neutralTownIcon().options.iconSize[0]).toBeLessThan(townIcon('Surely').options.iconSize[0]);
  expect(clusterIcon(3, 'town', true).options.iconSize[0]).toBeLessThan(clusterIcon(3, 'town').options.iconSize[0]);
  expect(clusterIcon(3, 'town', true).options.html).toContain('mk-neutral-count');
});
