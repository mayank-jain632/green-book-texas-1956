export const DEFAULT_SHARE_STATE = { routeId: '', buffer: 10, layers: { listings: true, towns: true } };

const LAYERS = {
  both: { listings: true, towns: true },
  greenbook: { listings: true, towns: false },
  research: { listings: false, towns: true },
};

export function parseShareState(hash) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const rawBuffer = Number(params.get('miles'));
  return {
    routeId: params.get('drive') || '',
    buffer: Number.isInteger(rawBuffer) && rawBuffer >= 1 && rawBuffer <= 50 ? rawBuffer : 10,
    layers: LAYERS[params.get('layers')] || LAYERS.both,
  };
}

export function formatShareState({ routeId, buffer, layers }) {
  const params = new URLSearchParams();
  if (routeId) params.set('drive', routeId);
  params.set('miles', String(buffer));
  params.set('layers', Object.keys(LAYERS).find((key) =>
    LAYERS[key].listings === layers.listings && LAYERS[key].towns === layers.towns) || 'both');
  return `#${params.toString()}`;
}
