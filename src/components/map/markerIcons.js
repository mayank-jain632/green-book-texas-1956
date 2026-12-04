import L from 'leaflet';

// Evidence tiers use the sundown database entry's own wording, in this order.
export const TIERS = ['Surely', 'Probable', 'Possible'];

const svgIcon = (html, size) =>
  L.divIcon({
    className: 'marker-icon',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });

/** Solid circle: a listing placed at its printed street address on today's map. */
const listing = svgIcon(
  '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="8" class="mk-listing"/></svg>',
  24,
);
export const listingIcon = () => listing;

/** Dashed ring with a count: listings that could only be placed at a town center. */
const cityIcons = new Map();
export const cityGroupIcon = (count) => {
  if (!cityIcons.has(count)) cityIcons.set(count, svgIcon(
    `<svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true"><circle cx="18" cy="18" r="14" class="mk-city-outline"/><circle cx="18" cy="18" r="14" class="mk-city"/><text x="18" y="23" text-anchor="middle" class="mk-count">${Number(count)}</text></svg>`,
    36,
  ));
  return cityIcons.get(count);
};

const DIAMOND = 'M16 3 L29 16 L16 29 L3 16 Z';
const LEFT_HALF = 'M16 3 L3 16 L16 29 Z';

/** Diamond: a sundown database entry. Fill shows the entry's own rating. */
const townIcons = new Map();
export function townIcon(tier) {
  if (townIcons.has(tier)) return townIcons.get(tier);
  const fill =
    tier === 'Surely'
      ? `<path d="${DIAMOND}" class="mk-town mk-town-solid"/>`
      : tier === 'Probable'
        ? `<path d="${DIAMOND}" class="mk-town mk-town-empty"/><path d="${LEFT_HALF}" class="mk-town-half"/>`
        : `<path d="${DIAMOND}" class="mk-town mk-town-empty"/>`;
  const icon = svgIcon(`<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><path d="${DIAMOND}" class="mk-town-outline"/>${fill}</svg>`, 32);
  townIcons.set(tier, icon);
  return icon;
}

const neutralTown = svgIcon(
  '<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="5" class="mk-neutral"/></svg>',
  18,
);
export const neutralTownIcon = () => neutralTown;

const clusterIcons = new Map();
export function clusterIcon(count, kind, neutral = false) {
  const key = `${kind}-${count}-${neutral}`;
  if (clusterIcons.has(key)) return clusterIcons.get(key);
  const shape = kind === 'town'
    ? `<path d="M19 2 L36 19 L19 36 L2 19 Z" class="${neutral ? 'mk-cluster-neutral' : 'mk-cluster-town'}"/>`
    : '<circle cx="19" cy="19" r="16" class="mk-cluster-listing"/>';
  const icon = svgIcon(`<svg viewBox="0 0 38 38" width="38" height="38" aria-hidden="true">${shape}<text x="19" y="24" text-anchor="middle" class="mk-cluster-count">${Number(count)}</text></svg>`, 38);
  clusterIcons.set(key, icon);
  return icon;
}
