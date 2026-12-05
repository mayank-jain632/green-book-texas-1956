const PAPER = '#f2efe6';
const INK = '#1d1a16';

function wrapText(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function closeMapOverlays() {
  const map = document.querySelector('.texas-map')?.travelMap;
  if (!map) return () => {};
  const open = [];
  map.eachLayer((layer) => {
    if (layer.getPopup?.()?.isOpen()) {
      open.push([layer, 'Popup']);
      layer.closePopup();
    }
    if (layer.getTooltip?.()?.isOpen()) {
      open.push([layer, 'Tooltip']);
      layer.closeTooltip();
    }
  });
  return () => open.forEach(([layer, kind]) => layer[`open${kind}`]?.());
}

export async function saveViewImage() {
  const map = document.querySelector('.map-area');
  const result = document.querySelector('.result-card');
  if (!map) throw new Error('The map is not ready yet.');

  const { toCanvas } = await import('html-to-image');
  const options = { pixelRatio: 2, backgroundColor: PAPER, cacheBust: false };
  const restoreOverlays = closeMapOverlays();
  let mapImage;
  let resultImage;
  try {
    mapImage = await toCanvas(map, options);
    if (result) {
      const resultHeight = Math.ceil(Math.max(result.getBoundingClientRect().height, result.scrollHeight) + 8);
      resultImage = await toCanvas(result, {
        ...options,
        height: resultHeight,
        style: { boxSizing: 'border-box', height: `${resultHeight}px`, maxHeight: 'none', overflow: 'visible' },
      });
    }
  } finally {
    restoreOverlays();
  }
  const padding = 40;
  const gutter = 24;
  const width = mapImage.width + (resultImage ? resultImage.width + gutter : 0) + padding * 2;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  let ctx = canvas.getContext('2d');
  ctx.font = '18px sans-serif';
  const footerLines = [
    'Limits: locations are approximate; drives use today\'s roads; the listing and town samples are incomplete.',
    'Map data: OpenStreetMap contributors. Tiles: OpenStreetMap France. State outlines: U.S. Census Bureau. Listings: NYPL. Town entries: Tougaloo College.',
  ].flatMap((line) => wrapText(ctx, line, width - padding * 2));
  const footer = 56 + footerLines.length * 28;
  const height = Math.max(mapImage.height, resultImage?.height || 0) + padding * 2 + footer;
  canvas.height = height;
  ctx = canvas.getContext('2d');
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(mapImage, padding, padding);
  if (resultImage) ctx.drawImage(resultImage, padding + mapImage.width + gutter, padding);
  ctx.fillStyle = INK;
  ctx.font = '24px sans-serif';
  const y = height - footer + 20;
  ctx.fillText('What a Traveler Could Know, Texas, Fall 1956', padding, y);
  ctx.font = '18px sans-serif';
  footerLines.forEach((line, index) => ctx.fillText(line, padding, y + 32 + index * 28));

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('The image could not be created.');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'texas-green-book-1956-view.png';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
