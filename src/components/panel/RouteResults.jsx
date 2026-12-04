import { useEffect, useMemo, useRef } from 'react';
import { MAX_BUFFER, MIN_BUFFER } from './RouteControls.jsx';
import { RouteStrip } from './RouteStrip.jsx';
import { routeView } from '../../lib/routeMetrics.js';
import { sensitivityFinding } from '../../lib/sensitivityFinding.js';
import { intermediateTownSentence } from '../../lib/intermediateTowns.js';

const mi = (n) => `${Math.round(n)} miles`;
const townSummary = (from, to) => {
  const approximate = [from, to].filter((place) => place.location_quality !== 'address match');
  const caveat = approximate.length === 2 ? ' (both placed at town centers)' :
    approximate.length === 1 ? ` (${approximate[0].city} placed at a town center)` : '';
  return `From ${from.city} to ${to.city}${caveat}.`;
};

export function RouteResults({ route, routes, view, buffer, onBuffer, highlightedIds, onHighlight, allListings, allTowns, onResultVisible }) {
  const { gap, secondGap, listings, towns } = view;
  const approx = gap.miles !== null && [gap.from, gap.to].some((p) => p.location_quality !== 'address match');
  const ref = useRef(null);
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const card = ref.current?.querySelector('.result-card');
    const panel = ref.current?.closest('.panel');
    if (!card || !panel) return;
    const top = panel.scrollTop + card.getBoundingClientRect().top - panel.getBoundingClientRect().top - 16;
    panel.scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      onResultVisible?.();
    };
    panel.addEventListener('scrollend', done, { once: true });
    const fallback = setTimeout(done, calm ? 0 : 600);
    return () => { panel.removeEventListener('scrollend', done); clearTimeout(fallback); };
  }, [route.id, onResultVisible]);
  const listingTowns = new Set(listings.map((l) => l.city)).size;
  const sensitivity = useMemo(() => routes.map((r) => ({
    route: r,
    gaps: [5, 10, 25].map((distance) => routeView(allListings, allTowns, r.id, distance).gap.miles),
  })), [routes, allListings, allTowns]);

  return (
    <section ref={ref} aria-labelledby="results-heading" className="control-block results" aria-live="polite">
      <h2 id="results-heading">{route.name}</h2>
      <p className="map-note">
        The drawn road is today&rsquo;s road. Many of these roads did not exist in this form in 1956.
        &ldquo;Nearby&rdquo; here means within {buffer} miles of the road.
      </p>

      <div className="result-card">
        <fieldset className="buffer-presets">
          <legend>How far off the road would a traveler go for a listing?</legend>
          <div className="segmented-control">
            {[5, 10, 25].map((distance) => (
              <label key={distance}>
                <input type="radio" name="buffer-preset" checked={buffer === distance} onChange={() => onBuffer(distance)} />
                <span>{distance} miles</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="buffer-explain">A bigger distance counts more listings as reachable and may shrink the longest gap. This is a judgment call, so try different values.</p>
        <details className="fine-tune">
          <summary>Fine tune: {buffer} miles</summary>
          <label htmlFor="buffer">Distance from the road: <output htmlFor="buffer">{buffer} miles</output></label>
          <input id="buffer" type="range" min={MIN_BUFFER} max={MAX_BUFFER} step={1} value={buffer} onChange={(e) => onBuffer(Number(e.target.value))} />
        </details>
        <h3>Longest stretch with no Green Book listing within {buffer} miles</h3>
        {gap.miles === null ? (
          <p>Fewer than two Green Book listings are within {buffer} miles of this drive, so no stretch can be measured.</p>
        ) : (
          <>
            <p className="big-number">{mi(gap.miles)}</p>
            <p className="result-brackets">{townSummary(gap.from, gap.to)}</p>
            <p>Distance along today&rsquo;s road between these two listed places, shown by the dotted orange line.</p>
            {secondGap.miles !== null && (
              <p className="second-gap-note">
                The next-longest stretch is {mi(secondGap.miles)}, {secondGap.from.city} to {secondGap.to.city}.{' '}
                {intermediateTownSentence(route, listings, buffer)}
              </p>
            )}
            <RouteStrip route={route} view={view} highlightedIds={highlightedIds} onHighlight={onHighlight} />
            {approx && (
              <p className="map-note">At least one end is only placed at a town center, so this is approximate.</p>
            )}
          </>
        )}
        <div className="sensitivity">
          <h3>How the gap changes with distance</h3>
          <p className="sensitivity-finding">{sensitivityFinding(route.name, sensitivity.find((row) => row.route.id === route.id).gaps)}</p>
          <table>
            <thead><tr><th scope="col">Drive</th><th scope="col">5 mi</th><th scope="col">10 mi</th><th scope="col">25 mi</th></tr></thead>
            <tbody>
              {sensitivity.map(({ route: r, gaps }) => (
                <tr key={r.id} className={r.id === route.id ? 'current-route' : ''}>
                  <th scope="row">{r.name}</th>
                  {gaps.map((miles, i) => <td key={i}>{miles === null ? 'None' : Math.round(miles)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted">Miles between consecutive listed places on today&rsquo;s road. These are estimates, not 1956 travel distances.</p>
        </div>
      </div>

      <h3>Green Book listings along the drive</h3>
      <p>
        {listings.length} {listings.length === 1 ? 'listing' : 'listings'} in {listingTowns}{' '}
        {listingTowns === 1 ? 'town' : 'towns'}. The Texas section lists only lodging and restaurants.
      </p>

      <h3>Sundown town entries along the drive</h3>
      {towns.length === 0 ? (
        <p>None in this sample. That does not mean none existed: the database is incomplete.</p>
      ) : (
        <ul className="plain-list">
          {towns.map((t) => (
            <li key={t.id}>
              <a href={t.entry_url}>{t.place}</a>, entry wording: <strong>{t.status_label}</strong>
              <span className="muted"> (evidence period: {t.evidence_period})</span>
            </li>
          ))}
        </ul>
      )}
      <p className="map-note">
        A town missing from this list is not evidence that it was welcoming. These entries come from later
        research and may not describe 1956.
      </p>

    </section>
  );
}
