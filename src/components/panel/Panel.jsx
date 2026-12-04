import { useState } from 'react';
import { AboutData } from './AboutData.jsx';
import { RouteControls } from './RouteControls.jsx';
import { RouteResults } from './RouteResults.jsx';
import { ViewControls } from './ViewControls.jsx';
import { saveViewImage } from '../../lib/saveView.js';

export function Panel({ routes, route, view, layers, onLayers, routeId, onRoute, buffer, onBuffer, highlightedIds, onHighlight, allListings, allTowns, aboutOpen, onAboutToggle, onResultVisible, onContentNote }) {
  const [exportStatus, setExportStatus] = useState('');
  const exportImage = async () => {
    setExportStatus('Creating image...');
    try {
      await saveViewImage();
      setExportStatus('Image saved.');
    } catch (error) {
      setExportStatus(`Image could not be saved: ${error.message}`);
    }
  };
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
      {route ? (
        <RouteResults route={route} routes={routes} view={view} buffer={buffer} onBuffer={onBuffer} highlightedIds={highlightedIds} onHighlight={onHighlight} allListings={allListings} allTowns={allTowns} onResultVisible={onResultVisible} />
      ) : (
        <p className="muted distance-prompt">Pick a drive to see how distance changes the result.</p>
      )}
      <ViewControls layers={layers} onLayers={onLayers} />
      <div className="export-view control-block">
        <button type="button" onClick={exportImage}>Save this view as an image</button>
        <p role="status">{exportStatus}</p>
      </div>
      <AboutData open={aboutOpen} onToggle={onAboutToggle} onContentNote={onContentNote} />
      <footer className="panel-footer">
        Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.
        Tiles by <a href="https://www.openstreetmap.fr/">OpenStreetMap France</a>. State outlines by{' '}
        <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html">U.S. Census Bureau</a>.
      </footer>
    </aside>
  );
}
