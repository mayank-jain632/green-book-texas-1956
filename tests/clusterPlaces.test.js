import { describe, expect, it } from 'vitest';
import { clusterPlaces } from '../src/lib/clusterPlaces.js';

describe('clusterPlaces', () => {
  it('keeps every place exactly once while grouping overlapping points', () => {
    const places = [
      { id: 'a', lat: 1, lon: 1 },
      { id: 'b', lat: 2, lon: 2 },
      { id: 'c', lat: 3, lon: 3 },
    ];
    const xy = { a: { x: 10, y: 10 }, b: { x: 18, y: 15 }, c: { x: 200, y: 200 } };
    const groups = clusterPlaces(places, (place) => xy[place.id], 24);
    expect(groups.map((group) => group.members.length)).toEqual([2, 1]);
    expect(groups.flatMap((group) => group.members.map((place) => place.id)).sort()).toEqual(['a', 'b', 'c']);
  });
});
