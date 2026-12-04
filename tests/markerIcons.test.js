// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { clusterIcon, neutralTownIcon, townIcon } from '../src/components/map/markerIcons.js';

it('keeps off-route sundown markers smaller than on-route markers', () => {
  expect(neutralTownIcon().options.iconSize[0]).toBeLessThan(townIcon('Surely').options.iconSize[0]);
  expect(clusterIcon(3, 'town', true).options.iconSize[0]).toBeLessThan(clusterIcon(3, 'town').options.iconSize[0]);
  expect(clusterIcon(3, 'town', true).options.html).toContain('mk-neutral-count');
});
