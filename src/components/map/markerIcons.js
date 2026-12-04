import L from 'leaflet';

// Evidence tiers use the sundown database entry's own wording, in this order.
export const TIERS = ['Surely', 'Probable', 'Possible'];

const svgIcon = (html, size, offset = { x: 0, y: 0 }) =>
  L.divIcon({
    className: 'marker-icon',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2 - offset.x, size / 2 - offset.y],
    popupAnchor: [offset.x, -size / 2 + offset.y],
  });

// SVG attributes survive the image export when stylesheet rules do not.
const GREEN = '#1f5d3a';
const BRICK = '#8a2a1d';
const PAPER = '#f2efe6';
const INK = '#1d1a16';
const countStyle = (color, size = 14) => `fill="${color}" font-family="Arial, sans-serif" font-size="${size}" font-weight="600"`;

/** Solid circle: a listing placed at its printed street address on today's map. */
const listing = svgIcon(
  `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="8" class="mk-listing" fill="${GREEN}" stroke="white" stroke-width="3"/></svg>`,
  24,
);
export const listingIcon = () => listing;

/** Dashed ring with a count: listings that could only be placed at a town center. */
const cityIcons = new Map();
export const cityGroupIcon = (count, offset = { x: 0, y: 0 }) => {
  const key = `${count}:${offset.x}:${offset.y}`;
  if (!cityIcons.has(key)) cityIcons.set(key, svgIcon(
    `<svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true"><circle cx="18" cy="18" r="14" class="mk-city-outline" fill="none" stroke="white" stroke-width="6"/><circle cx="18" cy="18" r="14" class="mk-city" fill="${PAPER}" stroke="${GREEN}" stroke-width="3" stroke-dasharray="5 4"/><text x="18" y="23" text-anchor="middle" class="mk-count" ${countStyle(INK)}>${Number(count)}</text></svg>`,
    36,
    offset,
  ));
  return cityIcons.get(key);
};

const DIAMOND = 'M16 3 L29 16 L16 29 L3 16 Z';
const LEFT_HALF = 'M16 3 L3 16 L16 29 Z';

/** Diamond: a sundown database entry. Fill shows the entry's own rating. */
const townIcons = new Map();
export function townIcon(tier) {
  if (townIcons.has(tier)) return townIcons.get(tier);
  const fill =
    tier === 'Surely'
      ? `<path d="${DIAMOND}" class="mk-town mk-town-solid" fill="${BRICK}" stroke="${BRICK}" stroke-width="3" stroke-linejoin="round"/>`
      : tier === 'Probable'
        ? `<path d="${DIAMOND}" class="mk-town mk-town-empty" fill="${PAPER}" stroke="${BRICK}" stroke-width="3" stroke-linejoin="round"/><path d="${LEFT_HALF}" class="mk-town-half" fill="${BRICK}"/>`
        : `<path d="${DIAMOND}" class="mk-town mk-town-empty" fill="${PAPER}" stroke="${BRICK}" stroke-width="3" stroke-linejoin="round"/>`;
  const icon = svgIcon(`<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><path d="${DIAMOND}" class="mk-town-outline" fill="none" stroke="white" stroke-width="6" stroke-linejoin="round"/>${fill}</svg>`, 32);
  townIcons.set(tier, icon);
  return icon;
}

const neutralTown = svgIcon(
  '<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="4.5" class="mk-neutral" fill="#a5a29b"/></svg>',
  14,
);
export const neutralTownIcon = () => neutralTown;

const clusterIcons = new Map();
export function clusterIcon(count, kind, neutral = false) {
  const key = `${kind}-${count}-${neutral}`;
  if (clusterIcons.has(key)) return clusterIcons.get(key);
  if (kind === 'town' && neutral) {
    const icon = svgIcon(`<svg viewBox="0 0 26 26" width="26" height="26" aria-hidden="true"><circle cx="13" cy="13" r="11" class="mk-cluster-neutral" fill="#d4d1c8" stroke="#8f8b81" stroke-width="1"/><text x="13" y="17" text-anchor="middle" class="mk-neutral-count" ${countStyle('#34312d', 12)}>${Number(count)}</text></svg>`, 26);
    clusterIcons.set(key, icon);
    return icon;
  }
  const shape = kind === 'town'
    ? `<path d="M19 2 L36 19 L19 36 L2 19 Z" class="mk-cluster-town" fill="${BRICK}" stroke="white" stroke-width="3" stroke-linejoin="round"/>`
    : `<circle cx="19" cy="19" r="16" class="mk-cluster-listing" fill="${GREEN}" stroke="white" stroke-width="3"/>`;
  const icon = svgIcon(`<svg viewBox="0 0 38 38" width="38" height="38" aria-hidden="true">${shape}<text x="19" y="24" text-anchor="middle" class="mk-cluster-count" ${countStyle('white')}>${Number(count)}</text></svg>`, 38);
  clusterIcons.set(key, icon);
  return icon;
}
