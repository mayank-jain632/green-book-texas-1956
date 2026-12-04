import { useEffect, useMemo, useRef, useState } from 'react';
import { Marker, Polyline, Popup, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import { cityGroupIcon, clusterIcon, listingIcon, neutralTownIcon, townIcon } from './markerIcons.js';
import { CityGroupPopup, ListingPopup } from '../popups/ListingPopup.jsx';
import { TownPopup } from '../popups/TownPopup.jsx';
import { clusterPlaces } from '../../lib/clusterPlaces.js';
import { cityBadgeLeader, cityBadgeOffsets } from '../../lib/cityBadgeOffsets.js';

const DIMMED = 0.35;
const opacityFor = (isActive) => (isActive ? 1 : DIMMED);
const POPUP_PADDING = { autoPanPaddingTopLeft: [16, 72], autoPanPaddingBottomRight: [16, 20] };

function HighlightMarker({ highlighted, onFocus, onBlur, children, eventHandlers, ...props }) {
  const markerRef = useRef(null);
  useEffect(() => {
    markerRef.current?.getElement()?.classList.toggle('is-highlighted', highlighted);
  }, [highlighted]);
  useEffect(() => {
    const element = markerRef.current?.getElement();
    const marker = markerRef.current;
    if (!element || !marker) return;
    const focus = () => { onFocus?.(); if (!marker.isPopupOpen()) marker.openTooltip(); };
    const blur = () => { onBlur?.(); marker.closeTooltip(); };
    element.addEventListener('focus', focus);
    element.addEventListener('blur', blur);
    return () => {
      element.removeEventListener('focus', focus);
      element.removeEventListener('blur', blur);
    };
  }, [onFocus, onBlur]);
  return (
    <Marker
      ref={markerRef}
      {...props}
      eventHandlers={{
        ...eventHandlers,
        popupopen: (event) => {
          markerRef.current?.closeTooltip();
          eventHandlers?.popupopen?.(event);
        },
      }}
    >
      {children}
    </Marker>
  );
}

function useClusters(places, threshold = 38) {
  const [revision, setRevision] = useState(0);
  const map = useMapEvents({
    zoomend: () => setRevision((n) => n + 1),
    moveend: () => setRevision((n) => n + 1),
    resize: () => setRevision((n) => n + 1),
  });
  return useMemo(
    () => clusterPlaces(places, (place) => map.latLngToContainerPoint([place.lat, place.lon]), threshold),
    [map, places, revision, threshold],
  );
}

function ListingClusterPopup({ members }) {
  return (
    <article className="popup">
      <h3>{members.length} Green Book listings in this map area</h3>
      <p className="popup-note">This count badge groups nearby map points. The listed addresses remain separate.</p>
      <ul className="popup-list">
        {members.map((listing) => (
          <li key={listing.id}>
            <strong>{listing.name}</strong>, {listing.category}, {listing.address_raw || 'no address printed'}, {listing.city}.{' '}
            <span className="popup-meta">Location: {listing.location_quality}.</span>{' '}
            <a href={`https://images.nypl.org/index.php?id=${listing.source_page_image_id}&t=w`}>Page image</a>
          </li>
        ))}
      </ul>
    </article>
  );
}

function TownClusterPopup({ members }) {
  return (
    <article className="popup">
      <h3>{members.length} sundown database entries in this map area</h3>
      <p className="popup-note">This count badge groups nearby town centers. Open each source for its evidence.</p>
      <ul className="popup-list">
        {members.map((town) => (
          <li key={town.id}><a href={town.entry_url}>{town.place}</a>, entry wording: {town.status_label}</li>
        ))}
      </ul>
    </article>
  );
}

export function ListingMarkers({ placed, groups, activeIds, highlightedIds, onHighlight }) {
  const map = useMap();
  const clusters = useClusters(placed);
  const offsets = cityBadgeOffsets(groups, clusters, (place) => map.latLngToContainerPoint([place.lat, place.lon]), map.getSize());
  const leaders = groups.map((group, index) => {
    const positions = cityBadgeLeader(
      group,
      offsets[index],
      (place) => map.latLngToContainerPoint([place.lat, place.lon]),
      (point) => map.containerPointToLatLng([point.x, point.y]),
    );
    return positions && { city: group.city, positions };
  }).filter(Boolean);
  return (
    <>
      {leaders.map((leader) => (
        <Polyline key={`badge-leader-${leader.city}`} positions={leader.positions} pathOptions={{ color: '#1f5d3a', weight: 2, opacity: 0.9 }} interactive={false} />
      ))}
      {clusters.map((cluster) => cluster.members.length === 1 ? (
        <HighlightMarker
          key={cluster.members[0].id}
          highlighted={highlightedIds.includes(cluster.members[0].id)}
          position={[cluster.lat, cluster.lon]}
          icon={listingIcon()}
          opacity={opacityFor(activeIds.has(cluster.members[0].id))}
          zIndexOffset={highlightedIds.includes(cluster.members[0].id) ? 1000 : 0}
          eventHandlers={{ mouseover: () => onHighlight([cluster.members[0].id]), mouseout: () => onHighlight([]) }}
          onFocus={() => onHighlight([cluster.members[0].id])}
          onBlur={() => onHighlight([])}
          title={`${cluster.members[0].name}, ${cluster.members[0].city} (Green Book listing, address match)`}
        >
          <Popup maxWidth={320} {...POPUP_PADDING}>
            <ListingPopup listing={cluster.members[0]} />
          </Popup>
        </HighlightMarker>
      ) : (
        <HighlightMarker
          key={cluster.members.map((p) => p.id).join('-')}
          highlighted={cluster.members.some((p) => highlightedIds.includes(p.id))}
          position={[cluster.lat, cluster.lon]}
          icon={clusterIcon(cluster.members.length, 'listing')}
          opacity={opacityFor(cluster.members.some((p) => activeIds.has(p.id)))}
          zIndexOffset={cluster.members.some((p) => highlightedIds.includes(p.id)) ? 1000 : 10}
          eventHandlers={{ mouseover: () => onHighlight(cluster.members.map((p) => p.id)), mouseout: () => onHighlight([]) }}
          onFocus={() => onHighlight(cluster.members.map((p) => p.id))}
          onBlur={() => onHighlight([])}
          title={`${cluster.members.length} Green Book listings nearby: ${cluster.members.map((p) => p.name).join(', ')}`}
        >
          <Popup maxWidth={340} {...POPUP_PADDING}><ListingClusterPopup members={cluster.members} /></Popup>
        </HighlightMarker>
      ))}
      {groups.map((group, index) => (
        <HighlightMarker
          key={group.city}
          highlighted={group.members.some((m) => highlightedIds.includes(m.id))}
          position={[group.lat, group.lon]}
          icon={cityGroupIcon(group.members.length, offsets[index])}
          opacity={opacityFor(group.members.some((m) => activeIds.has(m.id)))}
          zIndexOffset={group.members.some((m) => highlightedIds.includes(m.id)) ? 1000 : 0}
          eventHandlers={{ mouseover: () => onHighlight(group.members.map((m) => m.id)), mouseout: () => onHighlight([]) }}
          onFocus={() => onHighlight(group.members.map((m) => m.id))}
          onBlur={() => onHighlight([])}
          title={`${group.members.length} Green Book listings in ${group.city}, approximate (city)`}
        >
          <Popup maxWidth={340} {...POPUP_PADDING}>
            <CityGroupPopup group={group} shifted={offsets[index].x !== 0 || offsets[index].y !== 0} />
          </Popup>
        </HighlightMarker>
      ))}
    </>
  );
}

export function TownMarkers({ towns, activeIds, highlightedIds, onHighlight }) {
  const active = useMemo(() => towns.filter((town) => activeIds.has(town.id)), [towns, activeIds]);
  const inactive = useMemo(() => towns.filter((town) => !activeIds.has(town.id)), [towns, activeIds]);
  const activeClusters = useClusters(active);
  const inactiveClusters = useClusters(inactive);
  return [...activeClusters.map((cluster) => ({ ...cluster, neutral: false })), ...inactiveClusters.map((cluster) => ({ ...cluster, neutral: true }))].map((cluster) => cluster.members.length === 1 ? (
    <HighlightMarker
      key={cluster.members[0].id}
      highlighted={highlightedIds.includes(cluster.members[0].id)}
      position={[cluster.lat, cluster.lon]}
      icon={cluster.neutral ? neutralTownIcon() : townIcon(cluster.members[0].status_label)}
      zIndexOffset={highlightedIds.includes(cluster.members[0].id) ? 1000 : cluster.neutral ? -200 : 200}
      eventHandlers={{ mouseover: () => onHighlight([cluster.members[0].id]), mouseout: () => onHighlight([]) }}
      onFocus={() => onHighlight([cluster.members[0].id])}
      onBlur={() => onHighlight([])}
      title={`${cluster.members[0].place}: sundown database entry, ${cluster.members[0].status_label}${cluster.neutral ? ', outside chosen distance' : ''}`}
    >
      <Tooltip direction="top">{cluster.members[0].place}: {cluster.members[0].status_label}</Tooltip>
      <Popup maxWidth={340} {...POPUP_PADDING}><TownPopup town={cluster.members[0]} /></Popup>
    </HighlightMarker>
  ) : (
    <HighlightMarker
      key={cluster.members.map((p) => p.id).join('-')}
      highlighted={cluster.members.some((p) => highlightedIds.includes(p.id))}
      position={[cluster.lat, cluster.lon]}
      icon={clusterIcon(cluster.members.length, 'town', cluster.neutral)}
      zIndexOffset={cluster.members.some((p) => highlightedIds.includes(p.id)) ? 1000 : cluster.neutral ? -180 : 250}
      eventHandlers={{ mouseover: () => onHighlight(cluster.members.map((p) => p.id)), mouseout: () => onHighlight([]) }}
      onFocus={() => onHighlight(cluster.members.map((p) => p.id))}
      onBlur={() => onHighlight([])}
      title={`${cluster.members.length} sundown database entries nearby: ${cluster.members.map((p) => p.place).join(', ')}${cluster.neutral ? ', outside chosen distance' : ''}`}
    >
      <Tooltip direction="top">{cluster.members.map((p) => `${p.place}: ${p.status_label}`).join('; ')}{cluster.neutral ? ' (outside chosen distance)' : ''}</Tooltip>
      <Popup maxWidth={340} {...POPUP_PADDING}><TownClusterPopup members={cluster.members} /></Popup>
    </HighlightMarker>
  ));
}
