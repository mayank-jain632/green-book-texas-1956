const PAPER = '#f2efe6';
const INK = '#1d1a16';

export async function saveViewImage() {
  const map = document.querySelector('.map-area');
  const result = document.querySelector('.result-card');
  if (!map) throw new Error('The map is not ready yet.');

  const { toCanvas } = await import('html-to-image');
  const options = { pixelRatio: 2, backgroundColor: PAPER, cacheBust: false };
  const mapImage = await toCanvas(map, options);
  const resultImage = result ? await toCanvas(result, options) : null;
  const padding = 40;
  const gutter = 24;
  const footer = 116;
  const width = mapImage.width + (resultImage ? resultImage.width + gutter : 0) + padding * 2;
  const height = Math.max(mapImage.height, resultImage?.height || 0) + padding * 2 + footer;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(mapImage, padding, padding);
  if (resultImage) ctx.drawImage(resultImage, padding + mapImage.width + gutter, padding);
  ctx.fillStyle = INK;
  ctx.font = '24px sans-serif';
  const y = height - footer + 20;
  ctx.fillText('What a Traveler Could Know, Texas, Fall 1956', padding, y);
  ctx.font = '18px sans-serif';
  ctx.fillText('Limits: locations are approximate; drives use today\'s roads; the listing and town samples are incomplete.', padding, y + 32);
  ctx.fillText('Map data: OpenStreetMap contributors. Tiles: OpenStreetMap France. Listings: NYPL. Town entries: Tougaloo College.', padding, y + 62);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('The image could not be created.');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'texas-green-book-1956-view.png';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
