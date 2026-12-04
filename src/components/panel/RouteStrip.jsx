import { useEffect, useRef, useState } from 'react';
import { groupStripStops } from '../../lib/stripGroups.js';

const position = (place, route) => place.route_fit[route.id][1];
const percent = (miles, total) => `${Math.max(0, Math.min(100, (miles / total) * 100))}%`;
const placeName = (place) => place.name ?? place.place;

export function RouteStrip({ route, view, highlightedIds, onHighlight }) {
  const { listings, towns, gap, secondGap } = view;
  const trackRef = useRef(null);
  const [trackWidth, setTrackWidth] = useState(320);
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setTrackWidth(track.clientWidth || 320));
    observer.observe(track);
    return () => observer.disconnect();
  }, []);
  const stops = [
    ...listings.map((place) => ({ place, type: 'listing', kind: 'Green Book listing', mile: position(place, route) })),
    ...towns.map((place) => ({ place, type: 'town', kind: `Sundown entry: ${place.status_label}`, mile: position(place, route) })),
  ].sort((a, b) => a.mile - b.mile);
  const groupedStops = groupStripStops(stops, route.length_miles, trackWidth);
  const from = position(gap.from, route);
  const to = position(gap.to, route);

  return (
    <figure className="route-strip">
      <figcaption>Places along this drive</figcaption>
      <div className="era-key" aria-label="What the two sources represent">
        <span><i className="era-key-listing" aria-hidden="true" /> 1956 Green Book listings</span>
        <span><i className="era-key-town" aria-hidden="true" /> Later sundown town research</span>
      </div>
      <div ref={trackRef} className="route-strip-track" role="group" aria-label={`Stops along ${route.name}, from ${route.origin} to ${route.destination}`}>
        <div className="route-strip-line" aria-hidden="true" />
        {secondGap.miles !== null && (
          <div className="route-strip-second-gap" style={{ left: percent(position(secondGap.from, route), route.length_miles), width: percent(secondGap.miles, route.length_miles) }} aria-hidden="true" />
        )}
        <div className="route-strip-gap" style={{ left: percent(from, route.length_miles), width: percent(to - from, route.length_miles) }} aria-hidden="true">
          <span>{Math.round(gap.miles)} mi</span>
        </div>
        {groupedStops.map((members) => {
          const { place, kind, type } = members[0];
          const isTown = type === 'town';
          const ids = members.map((stop) => stop.place.id);
          const selected = ids.some((id) => highlightedIds.includes(id));
          const names = members.map((stop) => `${placeName(stop.place)} (${stop.place.city || stop.place.place}, ${stop.kind})`).join('; ');
          const miles = members.reduce((sum, stop) => sum + stop.mile, 0) / members.length;
          const cities = [...new Set(members.map((stop) => stop.place.city || stop.place.place))];
          const caption = members.length === 1 ? `${placeName(place)} (${kind})` :
            `${members.length} ${isTown ? 'sundown entries' : 'listings'} ${cities.length === 1 ? `near ${cities[0]}` : `near mile ${Math.round(miles)}`}`;
          const edge = miles / route.length_miles < 0.2 ? ' is-start' : miles / route.length_miles > 0.8 ? ' is-end' : '';
          return (
            <button
              key={ids.join('-')}
              type="button"
              className={`strip-stop ${isTown ? `strip-town ${members.length > 1 ? 'mixed' : place.status_label.toLowerCase()}` : 'strip-listing'}${members.length > 1 ? ' strip-group' : ''}${selected ? ' is-highlighted' : ''}${edge}`}
              style={{ left: percent(miles, route.length_miles) }}
              aria-label={`${caption}, about ${Math.round(miles)} miles from ${route.origin}. ${names}`}
              onMouseEnter={() => onHighlight(ids)}
              onMouseLeave={() => onHighlight([])}
              onFocus={() => onHighlight(ids)}
              onBlur={() => onHighlight([])}
            >
              {members.length > 1 && <span>{members.length}</span>}
              <span className="strip-tooltip" role="tooltip"><strong>{caption}</strong><br />{names}</span>
            </button>
          );
        })}
      </div>
      <div className="route-strip-ends"><span>{route.origin}</span><span>{route.destination}</span></div>
      <details className="strip-stops-text">
        <summary>Stops in order as text</summary>
        <ol>
          {stops.map(({ place, kind }) => (
            <li key={place.id}>{Math.round(position(place, route))} miles: {placeName(place)}, {kind}</li>
          ))}
        </ol>
      </details>
    </figure>
  );
}
