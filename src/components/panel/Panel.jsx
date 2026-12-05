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
        <details className="background" open={!route} key={route ? 'background-route' : 'background-map'}>
          <summary>Background</summary>
          <p><strong>The Green Book.</strong> Victor H. Green, a Harlem postal carrier, began publishing it in 1936. The guide continued after his death in 1960, with editions through 1966, listing businesses that would serve Black travelers.</p>
          <p><strong>Sundown towns.</strong> These were communities that kept Black residents out on purpose through ordinances, signs, intimidation, or violence. James W. Loewen writes that most formed between 1890 and 1940.</p>
          <p><strong>Jim Crow in Texas.</strong> Segregation was legal in the 1950s, and most white-owned hotels and restaurants refused Black customers, even outside sundown towns. Gaps on this map show where the Green Book listed nothing. They do not mark where danger began.</p>
        </details>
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
      <section className="control-block sources" aria-labelledby="sources-heading">
        <h2 id="sources-heading">Sources</h2>
        <ul className="plain-list">
          <li>James W. Loewen, <a href="https://books.google.com/books/about/Sundown_Towns.html?id=A2yR3-OaTMAC"><em>Sundown Towns: A Hidden Dimension of American Racism</em></a> (2005).</li>
          <li><a href="https://digitalcollections.nypl.org/items/9d4e7020-83b9-0132-4aed-58d385a7b928"><em>The Negro Travelers&rsquo; Green Book</em>, Fall 1956</a> (NYPL Digital Collections).</li>
          <li><a href="https://thc.texas.gov/learn/historic-resources-survey/african-american-travel-guide-survey-project">Texas Historical Commission, African American Travel Guide Survey Project</a>.</li>
          <li><a href="https://justice.tougaloo.edu/">Tougaloo College Sundown Towns Database</a>.</li>
          <li>Martin Luther King Jr., <a href="https://law2.umkc.edu/Faculty/Projects/FTrials/conlaw/mlkjail.html">&ldquo;Letter from Birmingham Jail&rdquo;</a> (1963). King described having to &ldquo;sleep night after night in the uncomfortable corners of your automobile because no motel will accept you.&rdquo;</li>
        </ul>
      </section>
      <footer className="panel-footer">
        Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.
        Tiles by <a href="https://www.openstreetmap.fr/">OpenStreetMap France</a>. State outlines by{' '}
        <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html">U.S. Census Bureau</a>.
      </footer>
    </aside>
  );
}
