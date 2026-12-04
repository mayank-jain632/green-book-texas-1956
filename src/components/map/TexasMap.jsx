import { useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import { AttributionControl, GeoJSON, MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { ListingMarkers, TownMarkers } from './MapLayers.jsx';
import { cumulativeMiles, sliceRoute } from '../../lib/routeMetrics.js';
import { splitByQuality } from '../../lib/groupListings.js';
import { Legend } from '../panel/Legend.jsx';
import stateOverview from '../../../public/data/state_overview.json';

const TEXAS_BOUNDS = [[25.82, -106.66], [36.51, -93.49]];
const PAN_BOUNDS = [[24.8, -107.9], [37.5, -92.2]];
const FIT_PADDING = [32, 32];
const DETAIL_ZOOM = 7.5;
const OVERVIEW_CITIES = ['Amarillo', 'El Paso', 'Dallas', 'San Antonio', 'Austin', 'Houston'];
const cityLabelIcon = (name) => L.divIcon({ className: 'overview-city-label', html: name, iconSize: [0, 0] });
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

function BaseMap({ listings }) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  const overview = zoom < DETAIL_ZOOM;
  const cities = useMemo(() => OVERVIEW_CITIES.map((name) => {
    const places = listings.filter((place) => place.city === name);
    const center = places.find((place) => place.location_quality === 'approximate (city)') || places[0];
    return center ? { name, lat: center.lat, lon: center.lon } : null;
  }).filter(Boolean), [listings]);
  return (
    <>
      {zoom >= DETAIL_ZOOM && <TileLayer
        url="https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png"
        subdomains="abc"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, tiles by <a href="https://www.openstreetmap.fr/">OpenStreetMap France</a>'
        maxZoom={18}
        updateWhenZooming={false}
      />}
      <GeoJSON
        data={stateOverview}
        style={(state) => ({
          color: state.properties.name === 'Texas' ? '#635f52' : '#b9b3a4',
          weight: state.properties.name === 'Texas' ? 2.5 : 1.25,
          fillColor: state.properties.name === 'Texas' ? '#e7e8df' : '#f2efe6',
          fillOpacity: overview ? 1 : 0,
          interactive: false,
        })}
        interactive={false}
      />
      {overview && cities.map((city) => <Marker
        key={city.name}
        position={[city.lat, city.lon]}
        icon={cityLabelIcon(city.name)}
        interactive={false}
        keyboard={false}
      />)}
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
      <BaseMap listings={listings} />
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
