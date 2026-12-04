import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { feature } from 'topojson-client';

const root = new URL('../', import.meta.url);
const topology = JSON.parse(readFileSync(new URL('node_modules/us-atlas/states-10m.json', root)));
const states = feature(topology, topology.objects.states);
const nearbyIds = new Set(['05', '22', '35', '40', '48']);
const names = { '05': 'Arkansas', '22': 'Louisiana', '35': 'New Mexico', '40': 'Oklahoma', '48': 'Texas' };
const overview = {
  type: 'FeatureCollection',
  features: states.features.filter((state) => nearbyIds.has(String(state.id))).map((state) => ({
    type: 'Feature',
    properties: { name: names[String(state.id)] },
    geometry: state.geometry,
  })),
};
const destination = fileURLToPath(new URL('public/data/state_overview.json', root));
writeFileSync(destination, `${JSON.stringify(overview)}\n`);
console.log(`Wrote ${overview.features.length} state outlines to ${destination}`);
