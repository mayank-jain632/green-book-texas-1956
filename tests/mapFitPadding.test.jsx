// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { fitPadding } from '../src/components/map/TexasMap.jsx';

const setWidth = (width) => Object.defineProperty(document.documentElement, 'clientWidth', {
  configurable: true,
  value: width,
});

afterEach(() => setWidth(1024));

it.each([390, 768])('uses small even map padding at %ipx', (width) => {
  setWidth(width);
  const map = { getSize: () => ({ x: width, y: 490 }) };
  expect(fitPadding(map, null)).toEqual({ paddingTopLeft: [20, 20], paddingBottomRight: [20, 32] });
  expect(fitPadding(map, { id: 'drive' })).toEqual({ paddingTopLeft: [20, 20], paddingBottomRight: [20, 32] });
});
