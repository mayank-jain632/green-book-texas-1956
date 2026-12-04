/** Move approximate town-center badges on screen only when they cover a placed listing marker. */
export function cityBadgeOffsets(groups, placedClusters, project, size) {
  const occupied = placedClusters.map((cluster) => ({
    ...project(cluster),
    radius: cluster.members.length > 1 ? 19 : 12,
  }));
  const directions = [[1, 0], [-1, 0], [0, -1], [0, 1], [0.7, -0.7], [-0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]];
  const overlaps = (point) => occupied.some((other) => Math.hypot(point.x - other.x, point.y - other.y) < 18 + other.radius + 4);
  return groups.map((group) => {
    const center = project(group);
    if (!overlaps(center)) {
      occupied.push({ ...center, radius: 18 });
      return { x: 0, y: 0 };
    }
    for (const radius of [42, 56, 72, 90, 112, 140]) {
      for (const [x, y] of directions) {
        const offset = { x: Math.round(x * radius), y: Math.round(y * radius) };
        const point = { x: center.x + offset.x, y: center.y + offset.y };
        if (point.x < 20 || point.x > size.x - 20 || point.y < 20 || point.y > size.y - 20 || overlaps(point)) continue;
        occupied.push({ ...point, radius: 18 });
        return offset;
      }
    }
    occupied.push({ ...center, radius: 18 });
    return { x: 0, y: 0 };
  });
}

/** Geographic endpoints for a screen-space leader from the true town center to its shifted badge. */
export function cityBadgeLeader(group, offset, project, unproject) {
  if (offset.x === 0 && offset.y === 0) return null;
  const center = project(group);
  return [
    [group.lat, group.lon],
    unproject({ x: center.x + offset.x, y: center.y + offset.y }),
  ];
}
