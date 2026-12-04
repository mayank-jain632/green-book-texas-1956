export function groupStripStops(stops, routeMiles, trackPixels, thresholdPixels = 20) {
  const groups = [];
  for (const type of ['listing', 'town']) {
    const matching = stops.filter((stop) => stop.type === type).sort((a, b) => a.mile - b.mile);
    for (const stop of matching) {
      const last = groups.at(-1);
      const pixelDistance = last && (stop.mile - last.at(-1).mile) / routeMiles * trackPixels;
      if (last && last[0].type === type && pixelDistance <= thresholdPixels) last.push(stop);
      else groups.push([stop]);
    }
  }
  return groups.sort((a, b) => a[0].mile - b[0].mile);
}
