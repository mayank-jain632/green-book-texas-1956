import { useState } from 'react';
import { listingIcon, cityGroupIcon, townIcon } from '../map/markerIcons.js';

const iconHtml = (icon) => ({ __html: icon.options.html });
const STORAGE_KEY = 'map-legend-open';
const initiallyOpen = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) return saved === '1';
  } catch { /* use the screen-size default */ }
  return !window.matchMedia?.('(max-width: 40rem)').matches;
};

const ITEMS = [
  { icon: listingIcon(), text: 'Green Book listing at a matching street address today' },
  { icon: cityGroupIcon(3), text: 'Green Book listings placed at a town center (number = listings)' },
  { icon: townIcon('Surely'), text: 'Sundown entry: Surely' },
  { icon: townIcon('Probable'), text: 'Sundown entry: Probable' },
  { icon: townIcon('Possible'), text: 'Sundown entry: Possible' },
];

export function Legend() {
  const [open, setOpen] = useState(initiallyOpen);
  const updateOpen = (event) => {
    const next = event.currentTarget.open;
    setOpen(next);
    try { localStorage.setItem(STORAGE_KEY, next ? '1' : '0'); } catch { /* storage unavailable */ }
  };
  return (
    <details className="map-legend" open={open} onToggle={updateOpen}>
      <summary>Map key</summary>
      <ul className="legend">
        {ITEMS.map((item) => (
          <li key={item.text}>
            <span className="legend-icon" dangerouslySetInnerHTML={iconHtml(item.icon)} />
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
      <div className="legend-gap"><span aria-hidden="true" /> Dotted orange line: longest gap</div>
      <p className="muted">Number badges group nearby markers. Open one to see every name.</p>
      <p className="muted">
        Strength words are the database&rsquo;s own labels.
      </p>
    </details>
  );
}
