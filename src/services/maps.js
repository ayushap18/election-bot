// @ts-check

/**
 * Builds a Google Maps search URL without exposing an API key.
 * @param {string} query
 * @returns {string}
 */
export function buildGoogleMapsSearchUrl(query) {
  const normalized = String(query || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!normalized) return '';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(normalized)}`;
}

/**
 * Adds Google Maps links to Google Civic polling/early-vote locations when present.
 * @param {Record<string, unknown>} payload
 * @returns {Record<string, unknown>}
 */
export function addMapsLinks(payload) {
  const clone = structuredClone(payload);
  for (const key of ['pollingLocations', 'earlyVoteSites', 'dropOffLocations']) {
    const locations = clone[key];
    if (!Array.isArray(locations)) continue;
    for (const location of locations) {
      const address = location?.address;
      const parts = [address?.locationName, address?.line1, address?.city, address?.state, address?.zip].filter(
        Boolean
      );
      const url = buildGoogleMapsSearchUrl(parts.join(', '));
      if (url) location.googleMapsUrl = url;
    }
  }
  return clone;
}
