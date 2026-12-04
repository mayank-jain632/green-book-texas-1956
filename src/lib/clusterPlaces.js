/** Group map points whose marker centers overlap at the current zoom. */
export function clusterPlaces(places, project, thresholdPixels = 36) {
  const points = places.map((place) => project(place));
  const parent = places.map((_, i) => i);
  const root = (i) => {
    while (parent[i] !== i) i = parent[i];
    return i;
  };
  for (let i = 0; i < places.length; i += 1) {
    for (let j = i + 1; j < places.length; j += 1) {
      if (Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y) < thresholdPixels) {
        parent[root(j)] = root(i);
      }
    }
  }
  const groups = new Map();
  for (let i = 0; i < places.length; i += 1) {
    const key = root(i);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(places[i]);
  }
  return [...groups.values()].map((members) => ({
    members,
    lat: members.reduce((sum, place) => sum + place.lat, 0) / members.length,
    lon: members.reduce((sum, place) => sum + place.lon, 0) / members.length,
  }));
}
