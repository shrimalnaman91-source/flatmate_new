/**
 * Tenant-listing matching.
 * Scores each listing 0-100 against tenant preferences + returns reasons.
 */

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function scoreListing(listing, prefs) {
  const reasons = [];
  let score = 0;

  // --- Budget (40) ---
  if (prefs.budgetMin != null || prefs.budgetMax != null) {
    const min = prefs.budgetMin ?? 0;
    const max = prefs.budgetMax ?? Infinity;
    if (listing.rent >= min && listing.rent <= max) {
      score += 40;
      reasons.push({ kind: 'good', text: 'Within budget' });
    } else if (listing.rent < min) {
      score += 34;
      reasons.push({ kind: 'good', text: 'Below budget' });
    } else {
      const overshoot = (listing.rent - max) / max;
      if (overshoot > 0.25) {
        return {
          score: 0, commuteKm: null, disqualified: true,
          reasons: [{ kind: 'bad', text: `Over budget by ₹${(listing.rent - max).toLocaleString('en-IN')}` }],
        };
      }
      score += Math.max(0, 40 * (1 - overshoot * 3));
      reasons.push({ kind: 'warn', text: 'Slightly over budget' });
    }
  } else score += 40;

  // --- BHK (15) ---
  if (prefs.bhk) {
    const target = prefs.bhk;
    if (listing.bhk === target || (target === '4BHK' && (listing.bhk === '4BHK' || listing.bhk === '4+BHK'))) {
      score += 15;
      reasons.push({ kind: 'good', text: `${listing.bhk} matches` });
    } else {
      const num = (b) => parseInt(String(b).replace(/[^0-9]/g, ''), 10) || 0;
      const diff = Math.abs(num(listing.bhk) - num(target));
      if (diff === 1) { score += 8; reasons.push({ kind: 'warn', text: `${listing.bhk} (wanted ${target})` }); }
      else { score += 2; reasons.push({ kind: 'bad', text: `${listing.bhk} (wanted ${target})` }); }
    }
  } else score += 15;

  // --- Gender (15, hard filter if mismatched) ---
  if (prefs.gender) {
    const t = listing.tenant;
    if (!t || t === 'ANYONE' || t === 'BACHELOR' || t === 'FAMILY') {
      score += 12;
    } else if (t === prefs.gender) {
      score += 15;
      reasons.push({ kind: 'good', text: `${prefs.gender === 'MALE' ? 'Men' : 'Women'} welcome` });
    } else {
      return {
        score: 0, commuteKm: null, disqualified: true,
        reasons: [{ kind: 'bad', text: `Only for ${t === 'MALE' ? 'men' : 'women'}` }],
      };
    }
  } else score += 15;

  // --- Commute (30) ---
  let commuteKm = null;
  if (prefs.office?.lat && prefs.office?.lng) {
    commuteKm = haversineKm(listing.lat, listing.lng, prefs.office.lat, prefs.office.lng);
    const maxC = prefs.maxCommuteKm || 10;
    if (commuteKm <= maxC) {
      score += 30 - 12 * (commuteKm / maxC);
      reasons.push({ kind: 'good', text: `${commuteKm.toFixed(1)}km from office` });
    } else if (commuteKm <= maxC * 1.5) {
      score += 8;
      reasons.push({ kind: 'warn', text: `${commuteKm.toFixed(1)}km from office` });
    } else {
      return {
        score: 0, commuteKm, disqualified: true,
        reasons: [{ kind: 'bad', text: `${commuteKm.toFixed(1)}km from office (too far)` }],
      };
    }
  } else score += 30;

  return { score: Math.round(Math.min(100, score)), commuteKm, reasons, disqualified: false };
}

export function rankListings(listings, prefs) {
  const anyPref =
    prefs.budgetMin != null || prefs.budgetMax != null ||
    prefs.bhk || prefs.gender || prefs.office;

  if (!anyPref) {
    return listings.map((l) => ({ listing: l, score: null, commuteKm: null, reasons: [] }));
  }

  const scored = [];
  for (const l of listings) {
    const r = scoreListing(l, prefs);
    if (!r.disqualified) scored.push({ listing: l, ...r });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored;
}
