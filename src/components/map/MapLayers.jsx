import { useEffect, useRef } from 'react';
import { Marker, Popup } from 'react-leaflet';
import { cityGroupIcon, listingIcon, townIcon } from './markerIcons.js';
import { CityGroupPopup, ListingPopup } from '../popups/ListingPopup.jsx';
import { TownPopup } from '../popups/TownPopup.jsx';

const DIMMED = 0.35;
const opacityFor = (isActive) => (isActive ? 1 : DIMMED);

function HighlightMarker({ highlighted, children, ...props }) {
  const markerRef = useRef(null);
  useEffect(() => {
    markerRef.current?.getElement()?.classList.toggle('is-highlighted', highlighted);
  }, [highlighted]);
  return <Marker ref={markerRef} {...props}>{children}</Marker>;
}

export function ListingMarkers({ placed, groups, activeIds, highlightedIds, onHighlight }) {
  return (
    <>
      {placed.map((listing) => (
        <HighlightMarker
          key={listing.id}
          highlighted={highlightedIds.includes(listing.id)}
          position={[listing.lat, listing.lon]}
          icon={listingIcon()}
          opacity={opacityFor(activeIds.has(listing.id))}
          zIndexOffset={highlightedIds.includes(listing.id) ? 1000 : 0}
          eventHandlers={{ mouseover: () => onHighlight([listing.id]), mouseout: () => onHighlight([]), focus: () => onHighlight([listing.id]), blur: () => onHighlight([]) }}
          title={`${listing.name}, ${listing.city} (Green Book listing, address match)`}
        >
          <Popup maxWidth={320}>
            <ListingPopup listing={listing} />
          </Popup>
        </HighlightMarker>
      ))}
      {groups.map((group) => (
        <HighlightMarker
          key={group.city}
          highlighted={group.members.some((m) => highlightedIds.includes(m.id))}
          position={[group.lat, group.lon]}
          icon={cityGroupIcon(group.members.length)}
          opacity={opacityFor(group.members.some((m) => activeIds.has(m.id)))}
          zIndexOffset={group.members.some((m) => highlightedIds.includes(m.id)) ? 1000 : 0}
          eventHandlers={{ mouseover: () => onHighlight(group.members.map((m) => m.id)), mouseout: () => onHighlight([]), focus: () => onHighlight(group.members.map((m) => m.id)), blur: () => onHighlight([]) }}
          title={`${group.members.length} Green Book listings in ${group.city}, approximate (city)`}
        >
          <Popup maxWidth={340}>
            <CityGroupPopup group={group} />
          </Popup>
        </HighlightMarker>
      ))}
    </>
  );
}

export function TownMarkers({ towns, activeIds, highlightedIds, onHighlight }) {
  return towns.map((town) => (
    <HighlightMarker
      key={town.id}
      highlighted={highlightedIds.includes(town.id)}
      position={[town.lat, town.lon]}
      icon={townIcon(town.status_label)}
      opacity={opacityFor(activeIds.has(town.id))}
      zIndexOffset={highlightedIds.includes(town.id) ? 1000 : 200}
      eventHandlers={{ mouseover: () => onHighlight([town.id]), mouseout: () => onHighlight([]), focus: () => onHighlight([town.id]), blur: () => onHighlight([]) }}
      title={`${town.place}: sundown database entry, ${town.status_label}`}
    >
      <Popup maxWidth={340}>
        <TownPopup town={town} />
      </Popup>
    </HighlightMarker>
  ));
}
