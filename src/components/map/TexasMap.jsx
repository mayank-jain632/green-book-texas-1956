import { useEffect, useMemo, useState } from 'react';
import { AttributionControl, GeoJSON, MapContainer, Polyline, TileLayer, useMap } from 'react-leaflet';
import { ListingMarkers, TownMarkers } from './MapLayers.jsx';
import { cumulativeMiles, sliceRoute } from '../../lib/routeMetrics.js';
import { splitByQuality } from '../../lib/groupListings.js';
import { Legend } from '../panel/Legend.jsx';
import stateOverview from '../../../public/data/state_overview.json';

const TEXAS_BOUNDS = [[25.82, -106.66], [36.51, -93.49]];
const PAN_BOUNDS = [[24.8, -107.9], [37.5, -92.2]];
const FIT_PADDING = [32, 32];
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function FitToRoute({ route, resetCount }) {
  const map = useMap();
  useEffect(() => {
    const fit = () => {
      const texasZoom = map.getBoundsZoom(TEXAS_BOUNDS);
      map.setMinZoom(Math.max(3, Math.floor((texasZoom - 0.75) * 4) / 4));
      const bounds = route ? route.coordinates.map(([lon, lat]) => [lat, lon]) : TEXAS_BOUNDS;
      map.fitBounds(bounds, {
        padding: FIT_PADDING,
        maxZoom: route ? 8 : undefined,
        animate: !prefersReducedMotion(),
      });
    };
    fit();
    map.on('resize', fit);
    return () => map.off('resize', fit);
  }, [map, route, resetCount]);
  return null;
}

function InvalidateOnContainerResize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ pan: false, animate: false });
    });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

function BaseMap() {
  return (
    <>
      <TileLayer
        url="https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png"
        subdomains="abc"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, tiles by <a href="https://www.openstreetmap.fr/">OpenStreetMap France</a>'
        maxZoom={18}
        updateWhenZooming={false}
      />
      <GeoJSON
        data={stateOverview}
        style={(state) => ({
          color: state.properties.name === 'Texas' ? '#635f52' : '#b9b3a4',
          weight: state.properties.name === 'Texas' ? 2.5 : 1.25,
          fillOpacity: 0,
          interactive: false,
        })}
        interactive={false}
      />
    </>
  );
}

export function TexasMap({ listings, towns, showListings, showTowns, route, view, highlightedIds, onHighlight }) {
  const [resetCount, setResetCount] = useState(0);
  const split = useMemo(() => splitByQuality(listings), [listings]);
  const cumulative = useMemo(() => (route ? cumulativeMiles(route.coordinates) : null), [route]);

  const activeIds = useMemo(() => {
    if (!route) return new Set([...listings, ...towns].map((p) => p.id));
    return new Set([...view.listings, ...view.towns].map((p) => p.id));
  }, [route, view, listings, towns]);

  const gapLine = useMemo(() => {
    if (!route || view.gap.miles === null) return null;
    const start = view.gap.from.route_fit[route.id][1];
    const end = view.gap.to.route_fit[route.id][1];
    return sliceRoute(route.coordinates, cumulative, start, end);
  }, [route, view, cumulative]);

  return (
    <>
    <MapContainer
      bounds={TEXAS_BOUNDS}
      maxBounds={PAN_BOUNDS}
      maxBoundsViscosity={1}
      zoomSnap={0.5}
      attributionControl={false}
      className="texas-map"
      zoomAnimation={!prefersReducedMotion()}
      aria-label="Map of Texas showing 1956 Green Book listings and sundown town database entries"
    >
      <AttributionControl prefix='State outlines: U.S. Census Bureau via us-atlas | Leaflet' />
      <BaseMap />
      <FitToRoute route={route} resetCount={resetCount} />
      <InvalidateOnContainerResize />
      {route && (
        <Polyline
          positions={route.coordinates.map(([lon, lat]) => [lat, lon])}
          pathOptions={{ color: '#1d1a16', weight: 4, opacity: 0.85 }}
          interactive={false}
        />
      )}
      {gapLine && (
        <Polyline
          positions={gapLine}
          pathOptions={{ color: '#b4580a', weight: 8, opacity: 0.8, dashArray: '2 10', lineCap: 'round' }}
          interactive={false}
        />
      )}
      {showListings && <ListingMarkers placed={split.placed} groups={split.groups} activeIds={activeIds} highlightedIds={highlightedIds} onHighlight={onHighlight} />}
      {showTowns && <TownMarkers towns={towns} activeIds={activeIds} highlightedIds={highlightedIds} onHighlight={onHighlight} />}
    </MapContainer>
    <button type="button" className="reset-view" onClick={() => setResetCount((n) => n + 1)}>
      Reset view
    </button>
    <Legend />
    </>
  );
}
