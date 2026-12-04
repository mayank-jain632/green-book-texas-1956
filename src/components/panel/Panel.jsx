import { AboutData } from './AboutData.jsx';
import { Legend } from './Legend.jsx';
import { RouteControls } from './RouteControls.jsx';
import { RouteResults } from './RouteResults.jsx';
import { ViewControls } from './ViewControls.jsx';

export function Panel({ routes, route, view, layers, onLayers, routeId, onRoute, buffer, onBuffer, highlightedIds, onHighlight }) {
  return (
    <aside className="panel" aria-label="Controls and results">
      <header>
        <p className="kicker">Texas, Fall 1956</p>
        <h1>What a Traveler Could Know</h1>
        {route ? (
          <p className="panel-intro-short">1956 Green Book listings alongside later sundown town research.</p>
        ) : (
          <p>
            In 1956, a Black family driving across Texas had to plan where to stop. This map puts two kinds of
            information side by side: the hotels and restaurants listed in the <em>Negro Travelers&rsquo;
            Green Book</em>, and towns that later researchers have documented as sundown towns.
          </p>
        )}
        <details className="how-to" open={!route} key={route ? 'route' : 'map'}>
          <summary>How to use it</summary>
          <p>Click a marker to read about it, or pick a drive to compare listed places along the road.</p>
        </details>
      </header>
      <RouteControls routes={routes} routeId={routeId} onRoute={onRoute} />
      {route && <RouteResults route={route} view={view} buffer={buffer} onBuffer={onBuffer} highlightedIds={highlightedIds} onHighlight={onHighlight} />}
      <ViewControls layers={layers} onLayers={onLayers} />
      <Legend />
      <AboutData />
    </aside>
  );
}
