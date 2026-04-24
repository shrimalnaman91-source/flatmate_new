export const fmtRent = (r) => {
  if (!r) return '—';
  if (r >= 100000) return '₹' + (r / 100000).toFixed(1) + 'L';
  if (r >= 1000) return '₹' + (r / 1000).toFixed(r % 1000 === 0 ? 0 : 1) + 'k';
  return '₹' + r;
};

export const fmtRentFull = (r) => (r ? '₹' + r.toLocaleString('en-IN') : '—');

// Rent band for marker colour
export const bhkBand = (r) => {
  if (r < 15000) return 'b1';
  if (r < 25000) return 'b2';
  if (r < 40000) return 'b3';
  return 'b4';
};

export const FURNISHING_LABEL = {
  FF: 'Fully Furnished',
  SF: 'Semi Furnished',
  UF: 'Unfurnished',
};

export const TENANT_LABEL = {
  FAMILY: 'Family',
  BACHELOR: 'Bachelors',
  MALE: 'Male',
  FEMALE: 'Female',
  ANYONE: 'Anyone',
  COMPANY: 'Company',
};

/**
 * Stable photo URL for a listing. Uses picsum.photos with a deterministic seed
 * derived from the listing id — same listing always shows the same photo.
 *
 * We use picsum because it's CDN-backed, needs no API key, handles CORS,
 * and serves images at any size. Real interior photos would come from the
 * original marketplace's CDN, but those are hotlink-protected.
 */
export function photoFor(id, width = 400, height = 300) {
  const seed = String(id || 'x').replace(/[^a-zA-Z0-9]/g, '').slice(0, 16) || 'x';
  return `https://picsum.photos/seed/${seed}/${width}/${height}`;
}
