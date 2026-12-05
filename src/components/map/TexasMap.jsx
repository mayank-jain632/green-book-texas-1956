import { useEffect, useMemo, useRef, useState } from 'react';
import { AttributionControl, GeoJSON, MapContainer, Polyline, TileLayer, useMap } from 'react-leaflet';
import { ListingMarkers, TownMarkers } from './MapLayers.jsx';
import { cumulativeMiles, sliceRoute } from '../../lib/routeMetrics.js';
import { splitByQuality } from '../../lib/groupListings.js';
import { Legend } from '../panel/Legend.jsx';

const TEXAS_BOUNDS = [[25.82, -106.66], [36.51, -93.49]];
const PAN_BOUNDS = [[24.8, -107.9], [37.5, -92.2]];
const FIT_PADDING = [32, 32];
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function fitPadding(map, route) {
  const size = map.getSize();
  if (document.documentElement.clientWidth < 900) {
    return { paddingTopLeft: [20, 20], paddingBottomRight: [20, 32] };
  }
  if (!route) return { padding: FIT_PADDING };
  const legend = map.getContainer().parentElement?.querySelector('.map-legend');
  const rect = legend?.open ? legend.getBoundingClientRect() : null;
  return {
    paddingTopLeft: [64, 64],
    paddingBottomRight: [
      Math.min(size.x * 0.28, Math.max(72, (rect?.width || 0) + 24)),
      Math.min(size.y * 0.28, Math.max(72, (rect?.height || 0) + 24)),
    ],
  };
}

function visiblePoints(view, showListings, showTowns) {
  return [
    ...(showListings ? view.listings : []),
    ...(showTowns ? view.towns : []),
  ].map((place) => [place.lat, place.lon]);
}

function fitMap(map, route, view, showListings, showTowns) {
  const texasZoom = map.getBoundsZoom(TEXAS_BOUNDS, false, fitPadding(map, null).padding || [20, 32]);
  map.setMinZoom(Math.max(3, Math.floor((texasZoom - 1) * 4) / 4));
  const bounds = route ? [
    ...route.coordinates.map(([lon, lat]) => [lat, lon]),
    ...visiblePoints(view, showListings, showTowns),
  ] : TEXAS_BOUNDS;
  map.fitBounds(bounds, {
    ...fitPadding(map, route),
    maxZoom: route ? 8 : undefined,
    animate: false,
  });
}

function markersOutsidePaddedView(map, route, view, showListings, showTowns) {
  const size = map.getSize();
  const padding = fitPadding(map, route);
  const [left, top] = padding.paddingTopLeft;
  const [right, bottom] = padding.paddingBottomRight;
  return visiblePoints(view, showListings, showTowns).some((point) => {
    const screen = map.latLngToContainerPoint(point);
    return screen.x < left || screen.x > size.x - right || screen.y < top || screen.y > size.y - bottom;
  });
}

function FitToRoute({ route, view, buffer, showListings, showTowns, resetCount, settledCount }) {
  const map = useMap();
  const viewRef = useRef(view);
  viewRef.current = view;
  const previousRef = useRef({ routeId: route?.id, buffer });
  const fitRef = useRef(null);
  fitRef.current = () => fitMap(map, route, viewRef.current, showListings, showTowns);
  useEffect(() => {
    let firstFrame;
    let secondFrame;
    const fitAfterLayout = () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      firstFrame = requestAnimationFrame(() => {
        secondFrame = requestAnimationFrame(() => {
          const container = map.getContainer();
          if (!container.clientWidth || !container.clientHeight) return;
          map.invalidateSize({ pan: false, animate: false });
          fitRef.current();
        });
      });
    };
    const observer = new ResizeObserver(fitAfterLayout);
    observer.observe(map.getContainer());
    fitAfterLayout();
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      observer.disconnect();
    };
  }, [map]);
  useEffect(() => {
    let firstFrame;
    let secondFrame;
    firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        const container = map.getContainer();
        if (!container.clientWidth || !container.clientHeight) return;
        map.invalidateSize({ pan: false, animate: false });
        fitRef.current();
      });
    });
    return () => { cancelAnimationFrame(firstFrame); cancelAnimationFrame(secondFrame); };
  }, [map, route, resetCount, settledCount, showListings, showTowns]);
  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = { routeId: route?.id, buffer };
    if (!route || previous.routeId !== route.id || previous.buffer === buffer) return;
    const frame = requestAnimationFrame(() => {
      if (markersOutsidePaddedView(map, route, view, showListings, showTowns)) {
        fitMap(map, route, view, showListings, showTowns);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [map, route, buffer, view, showListings, showTowns]);
  return null;
}

function BaseMap() {
  const [stateOverview, setStateOverview] = useState(null);
  useEffect(() => {
    let mounted = true;
    fetch(`${import.meta.env.BASE_URL}data/state_overview.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`State outline request failed: ${response.status}`);
        return response.json();
      })
      .then((data) => { if (mounted) setStateOverview(data); });
    return () => { mounted = false; };
  }, []);
  return (
    <>
      <TileLayer
        url="https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png"
        subdomains="abc"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, tiles by <a href="https://www.openstreetmap.fr/">OpenStreetMap France</a>'
        maxZoom={18}
        updateWhenZooming={false}
      />
      {stateOverview && <GeoJSON
        data={stateOverview}
        style={(state) => ({
          color: state.properties.name === 'Texas' ? '#635f52' : '#b9b3a4',
          weight: state.properties.name === 'Texas' ? 2.5 : 1.25,
          fillOpacity: 0,
          interactive: false,
        })}
        interactive={false}
      />}
    </>
  );
}

function CaptureMapBridge() {
  const map = useMap();
  useEffect(() => {
    const container = map.getContainer();
    container.travelMap = map;
    return () => { delete container.travelMap; };
  }, [map]);
  return null;
}

export function TexasMap({ listings, towns, showListings, showTowns, route, view, buffer, settledCount, highlightedIds, onHighlight }) {
  const [resetCount, setResetCount] = useState(0);
  const split = useMemo(() => splitByQuality(listings), [listings]);
  const cumulative = useMemo(() => (route ? cumulativeMiles(route.coordinates) : null), [route]);

  const activeIds = useMemo(() => {
    if (!route) return new Set([...listings, ...towns].map((p) => p.id));
    return new Set([...view.listings, ...view.towns].map((p) => p.id));
  }, [route, view, listings, towns]);

  const gapLines = useMemo(() => {
    if (!route) return { longest: null, second: null };
    const lineFor = (gap) => gap?.miles === null || !gap ? null : sliceRoute(
      route.coordinates,
      cumulative,
      gap.from.route_fit[route.id][1],
      gap.to.route_fit[route.id][1],
    );
    return { longest: lineFor(view.gap), second: lineFor(view.secondGap) };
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
      <CaptureMapBridge />
      <FitToRoute route={route} view={view} buffer={buffer} showListings={showListings} showTowns={showTowns} resetCount={resetCount} settledCount={settledCount} />
      {route && (
        <Polyline
          positions={route.coordinates.map(([lon, lat]) => [lat, lon])}
          pathOptions={{ color: '#1d1a16', weight: 4, opacity: 0.85 }}
          interactive={false}
        />
      )}
      {gapLines.second && (
        <Polyline
          positions={gapLines.second}
          pathOptions={{ color: '#d7975e', weight: 4, opacity: 0.9, dashArray: '10 8', lineCap: 'butt' }}
          interactive={false}
        />
      )}
      {gapLines.longest && (
        <Polyline
          positions={gapLines.longest}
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
