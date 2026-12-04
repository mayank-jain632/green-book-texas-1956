import { useEffect, useRef, useState } from 'react';
import { listingIcon, cityGroupIcon, townIcon } from '../map/markerIcons.js';

const iconHtml = (icon) => ({ __html: icon.options.html });
const storageKey = (narrow) => `map-legend-open-${narrow ? 'phone' : 'desktop'}`;
const savedOpen = (narrow) => {
  try {
    const saved = localStorage.getItem(storageKey(narrow));
    if (saved !== null) return saved === '1';
  } catch { /* use the screen-size default */ }
  return !narrow;
};

const ITEMS = [
  { icon: listingIcon(), text: 'Green Book listing at a matching street address today' },
  { icon: cityGroupIcon(3), text: 'Green Book listings placed at a town center (number = listings)' },
  { icon: townIcon('Surely'), text: 'Sundown entry: Surely' },
  { icon: townIcon('Probable'), text: 'Sundown entry: Probable' },
  { icon: townIcon('Possible'), text: 'Sundown entry: Possible' },
];

export function Legend() {
  const [open, setOpen] = useState(false);
  const narrowRef = useRef(true);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const narrow = document.documentElement.clientWidth < 900;
        narrowRef.current = narrow;
        setOpen(savedOpen(narrow));
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.documentElement);
    window.addEventListener('resize', measure);
    measure();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('resize', measure); };
  }, []);
  const toggleOpen = (event) => {
    event.preventDefault();
    const next = !open;
    setOpen(next);
    try { localStorage.setItem(storageKey(narrowRef.current), next ? '1' : '0'); } catch { /* storage unavailable */ }
  };
  return (
    <details className="map-legend" open={open}>
      <summary onClick={toggleOpen}>Map key</summary>
      <ul className="legend">
        {ITEMS.map((item) => (
          <li key={item.text}>
            <span className="legend-icon" dangerouslySetInnerHTML={iconHtml(item.icon)} />
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
      <div className="legend-gap"><span aria-hidden="true" /> Dotted orange line: longest gap</div>
      <div className="legend-gap legend-second-gap"><span aria-hidden="true" /> Dashed light orange line: next-longest gap</div>
      <p className="muted">Number badges group nearby markers. Open one to see every name.</p>
      <p className="muted">
        Strength words are the database&rsquo;s own labels.
      </p>
    </details>
  );
}
