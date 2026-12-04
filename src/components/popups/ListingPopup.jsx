import { QUALITY_ADDRESS } from '../../lib/groupListings.js';

const NYPL_BOOK = 'https://digitalcollections.nypl.org/items/9d4e7020-83b9-0132-4aed-58d385a7b928';
const pageImage = (id) => `https://images.nypl.org/index.php?id=${id}&t=w`;

export function QualityNote({ listing }) {
  return listing.location_quality === QUALITY_ADDRESS ? (
    <p className="popup-note">
      <strong>Location: address match.</strong> Placed at the same street address on today&rsquo;s map.
      Streets may have been renamed or renumbered since 1956.
    </p>
  ) : (
    <p className="popup-note">
      <strong>Location: approximate (city).</strong> The printed address could not be placed, so this
      listing is shown at the center of {listing.city}.
    </p>
  );
}

/** One Green Book listing, shown as printed in the Fall 1956 edition. */
export function ListingPopup({ listing }) {
  const association = /^Y\.[MW]\.C\.A\.$/.test(listing.name);
  return (
    <article className="popup">
      <p className="popup-era popup-era-1956">1956 information, as printed</p>
      <p className="popup-summary">A Fall 1956 Green Book listing in {listing.city}.</p>
      <h3>{listing.name}</h3>
      <dl className="popup-facts">
        <dt>Category</dt><dd>{listing.category}</dd>
        <dt>Address as printed</dt><dd>{listing.address_raw || 'no address printed'}</dd>
        <dt>Map location</dt><dd>{listing.location_quality}</dd>
      </dl>
      {association && <p className="popup-note">The listing names an association, but this entry does not establish that it offered lodging. Its category remains "other."</p>}
      <QualityNote listing={listing} />
      <p className="popup-source">
        Source: <a href={pageImage(listing.source_page_image_id)}>NYPL page image {listing.source_page_image_id}</a>
        {' '}from <a href={NYPL_BOOK}>The Negro Travelers&rsquo; Green Book, Fall 1956</a>.
      </p>
    </article>
  );
}

/** Several listings that share one approximate town-center point. */
export function CityGroupPopup({ group, shifted = false }) {
  return (
    <article className="popup">
      <p className="popup-era popup-era-1956">1956 information, as printed</p>
      <h3>
        {group.members.length} {group.members.length === 1 ? 'listing' : 'listings'} in {group.city}
      </h3>
      <p className="popup-note">
        <strong>Location: approximate (city).</strong> These could not be placed at a street address, so
        they share one point at the center of {group.city}. They are not at the same place.
        {shifted && ' The badge is shifted on screen so nearby address markers remain visible. A thin green line points back to the town center.'}
      </p>
      <ul className="popup-list">
        {group.members.map((m) => (
          <li key={m.id}>
            {m.name} <span className="popup-meta">({m.category}; {m.address_raw || 'no address printed'})</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
