const position = (place, route) => place.route_fit[route.id][1];
const percent = (miles, total) => `${Math.max(0, Math.min(100, (miles / total) * 100))}%`;
const placeName = (place) => place.name ?? place.place;

export function RouteStrip({ route, view, highlightedIds, onHighlight }) {
  const { listings, towns, gap } = view;
  const stops = [
    ...listings.map((place) => ({ place, kind: 'Green Book listing' })),
    ...towns.map((place) => ({ place, kind: `Sundown entry: ${place.status_label}` })),
  ].sort((a, b) => position(a.place, route) - position(b.place, route));
  const from = position(gap.from, route);
  const to = position(gap.to, route);

  return (
    <figure className="route-strip">
      <figcaption>Listed places and sundown entries along this drive</figcaption>
      <div className="route-strip-track" role="group" aria-label={`Stops along ${route.name}, from ${route.origin} to ${route.destination}`}>
        <div className="route-strip-line" aria-hidden="true" />
        <div className="route-strip-gap" style={{ left: percent(from, route.length_miles), width: percent(to - from, route.length_miles) }} aria-hidden="true">
          <span>{Math.round(gap.miles)} mi</span>
        </div>
        {stops.map(({ place, kind }) => {
          const isTown = kind.startsWith('Sundown');
          const selected = highlightedIds.includes(place.id);
          return (
            <button
              key={place.id}
              type="button"
              className={`strip-stop ${isTown ? `strip-town ${place.status_label.toLowerCase()}` : 'strip-listing'}${selected ? ' is-highlighted' : ''}`}
              style={{ left: percent(position(place, route), route.length_miles) }}
              aria-label={`${placeName(place)}, ${kind}, ${Math.round(position(place, route))} miles from ${route.origin}`}
              title={`${placeName(place)} (${kind})`}
              onMouseEnter={() => onHighlight([place.id])}
              onMouseLeave={() => onHighlight([])}
              onFocus={() => onHighlight([place.id])}
              onBlur={() => onHighlight([])}
            />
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
