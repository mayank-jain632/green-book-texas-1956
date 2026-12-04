/** Names of listed towns between the selected drive's endpoint towns, in road order. */
export function intermediateTowns(route, listings) {
  return [...new Set(listings.map((listing) => listing.city).filter((city) => city !== route.origin && city !== route.destination))];
}

export function intermediateTownSentence(route, listings, buffer) {
  const towns = intermediateTowns(route, listings);
  const prefix = `Between ${route.origin} and ${route.destination}, `;
  const subject = `Green Book listings within ${buffer} miles of the drive`;
  if (towns.length === 0) return `${prefix}no towns have ${subject}.`;
  const count = `${towns.length} ${towns.length === 1 ? 'town has' : 'towns have'}`;
  if (towns.length > 3) return `${prefix}${count} ${subject}.`;
  const names = towns.length === 1 ? towns[0] : towns.length === 2 ? towns.join(' and ') : `${towns[0]}, ${towns[1]}, and ${towns[2]}`;
  return `${prefix}${count} ${subject}: ${names}.`;
}
