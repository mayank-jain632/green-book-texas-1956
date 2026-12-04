const position = (place, route) => place.route_fit[route.id][1];
const percent = (miles, total) => `${Math.max(0, Math.min(100, (miles / total) * 100))}%`;
const placeName = (place) => place.name ?? place.place;
const kindFor = (stop) => stop.kind.startsWith('Sundown') ? stop.place.status_label : 'listing';

function groupNearbyStops(stops, route) {
  const groups = [];
  const nearbyMiles = route.length_miles * 0.02;
  for (const kind of ['listing', 'Surely', 'Probable', 'Possible']) {
    for (const stop of stops.filter((item) => kindFor(item) === kind)) {
      const last = groups.at(-1);
      if (last && kindFor(last[0]) === kind &&
          position(stop.place, route) - position(last[0].place, route) <= nearbyMiles) {
        last.push(stop);
      } else {
        groups.push([stop]);
      }
    }
  }
  return groups.sort((a, b) => position(a[0].place, route) - position(b[0].place, route));
}

export function RouteStrip({ route, view, highlightedIds, onHighlight }) {
  const { listings, towns, gap } = view;
  const stops = [
    ...listings.map((place) => ({ place, kind: 'Green Book listing' })),
    ...towns.map((place) => ({ place, kind: `Sundown entry: ${place.status_label}` })),
  ].sort((a, b) => position(a.place, route) - position(b.place, route));
  const groupedStops = groupNearbyStops(stops, route);
  const from = position(gap.from, route);
  const to = position(gap.to, route);

  return (
    <figure className="route-strip">
      <figcaption>Places along this drive</figcaption>
      <div className="era-key" aria-label="What the two sources represent">
        <span><i className="era-key-listing" aria-hidden="true" /> 1956 Green Book listings</span>
        <span><i className="era-key-town" aria-hidden="true" /> Later sundown town research</span>
      </div>
      <div className="route-strip-track" role="group" aria-label={`Stops along ${route.name}, from ${route.origin} to ${route.destination}`}>
        <div className="route-strip-line" aria-hidden="true" />
        <div className="route-strip-gap" style={{ left: percent(from, route.length_miles), width: percent(to - from, route.length_miles) }} aria-hidden="true">
          <span>{Math.round(gap.miles)} mi</span>
        </div>
        {groupedStops.map((members) => {
          const { place, kind } = members[0];
          const isTown = kind.startsWith('Sundown');
          const ids = members.map((stop) => stop.place.id);
          const selected = ids.some((id) => highlightedIds.includes(id));
          const names = members.map((stop) => placeName(stop.place)).join(', ');
          const miles = members.reduce((sum, stop) => sum + position(stop.place, route), 0) / members.length;
          return (
            <button
              key={ids.join('-')}
              type="button"
              className={`strip-stop ${isTown ? `strip-town ${place.status_label.toLowerCase()}` : 'strip-listing'}${members.length > 1 ? ' strip-group' : ''}${selected ? ' is-highlighted' : ''}`}
              style={{ left: percent(miles, route.length_miles) }}
              aria-label={`${members.length > 1 ? `${members.length} nearby places: ` : ''}${names}, ${kind}, about ${Math.round(miles)} miles from ${route.origin}`}
              title={`${names} (${kind})`}
              onMouseEnter={() => onHighlight(ids)}
              onMouseLeave={() => onHighlight([])}
              onFocus={() => onHighlight(ids)}
              onBlur={() => onHighlight([])}
            >{members.length > 1 && <span>{members.length}</span>}</button>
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
