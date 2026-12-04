// Pure helpers for the route panel. Positions and distances are in miles and were
// precomputed in Python (scripts/compute_routes.py); this file only applies the
// buffer setting and ranks the stretches between consecutive listings.

const EARTH_RADIUS_MILES = 3958.8;
const MILES_PER_DEGREE = 69.0933;
const toRad = (deg) => (deg * Math.PI) / 180;

function haversine([lon1, lat1], [lon2, lat2]) {
  const h =
    Math.sin(toRad(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lon2 - lon1) / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(h));
}

/** Running distance in miles at each [lon, lat] vertex. */
export function cumulativeMiles(coordinates) {
  const out = [0];
  for (let i = 1; i < coordinates.length; i += 1) {
    out.push(out[i - 1] + haversine(coordinates[i - 1], coordinates[i]));
  }
  return out;
}

function projectPoint(place, coordinates, cumulative) {
  let bestOff = Infinity;
  let bestAlong = 0;
  for (let i = 0; i < coordinates.length - 1; i += 1) {
    const [lonA, latA] = coordinates[i];
    const [lonB, latB] = coordinates[i + 1];
    const scale = Math.cos(toRad((latA + latB) / 2)) * MILES_PER_DEGREE;
    const ax = lonA * scale;
    const bx = lonB * scale;
    const px = place.lon * scale;
    const ay = latA * MILES_PER_DEGREE;
    const by = latB * MILES_PER_DEGREE;
    const py = place.lat * MILES_PER_DEGREE;
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
    const off = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
    if (off < bestOff) {
      bestOff = off;
      bestAlong = cumulative[i] + t * (cumulative[i + 1] - cumulative[i]);
    }
  }
  return [Math.round(bestOff * 100) / 100, Math.round(bestAlong * 100) / 100];
}

/** Complete the cached route fits in memory, including places 30 to 50 miles off the road. */
export function withRouteFits(places, routes) {
  const lines = routes.map((route) => ({ ...route, cumulative: cumulativeMiles(route.coordinates) }));
  return places.map((place) => {
    const routeFit = { ...place.route_fit };
    for (const route of lines) {
      if (!routeFit[route.id]) routeFit[route.id] = projectPoint(place, route.coordinates, route.cumulative);
    }
    return { ...place, route_fit: routeFit };
  });
}

/** Sub-line of the route between two positions, as Leaflet [lat, lon] pairs. */
export function sliceRoute(coordinates, cumulative, fromMiles, toMiles) {
  const pointAt = (mile) => {
    const segment = cumulative.findIndex((distance, index) => index > 0 && distance >= mile);
    if (segment < 1) return [coordinates.at(-1)[1], coordinates.at(-1)[0]];
    const start = cumulative[segment - 1];
    const portion = (mile - start) / (cumulative[segment] - start || 1);
    const [lonA, latA] = coordinates[segment - 1];
    const [lonB, latB] = coordinates[segment];
    return [latA + (latB - latA) * portion, lonA + (lonB - lonA) * portion];
  };
  return [
    pointAt(fromMiles),
    ...coordinates.flatMap(([lon, lat], index) => cumulative[index] > fromMiles && cumulative[index] < toMiles ? [[lat, lon]] : []),
    pointAt(toMiles),
  ];
}

const fitFor = (place, routeId) => place.route_fit[routeId];
const isInside = (place, routeId, bufferMiles) => {
  const fit = fitFor(place, routeId);
  return fit !== undefined && fit[0] <= bufferMiles;
};
const alongMiles = (place, routeId) => fitFor(place, routeId)[1];

/**
 * Listings and sundown entries within the buffer of a route, plus the two
 * longest distances between consecutive Green Book listings.
 */
export function routeView(listings, towns, routeId, bufferMiles) {
  const byAlong = (a, b) => alongMiles(a, routeId) - alongMiles(b, routeId);
  const insideListings = listings.filter((p) => isInside(p, routeId, bufferMiles)).sort(byAlong);
  const insideTowns = towns.filter((p) => isInside(p, routeId, bufferMiles)).sort(byAlong);

  const gaps = [];
  for (let i = 1; i < insideListings.length; i += 1) {
    const from = insideListings[i - 1];
    const to = insideListings[i];
    const miles = alongMiles(to, routeId) - alongMiles(from, routeId);
    gaps.push({ miles, from, to });
  }
  gaps.sort((a, b) => b.miles - a.miles);
  const emptyGap = { miles: null, from: null, to: null };
  return { listings: insideListings, towns: insideTowns, gap: gaps[0] ?? emptyGap, secondGap: gaps[1] ?? emptyGap };
}
