import React from 'react';
import { fmtRent, fmtRentFull } from '../utils/format';

export default function ListingCard({ listing, score, reasons, commuteKm, onClick, compact }) {
  const p = listing;
  const sizeStr = p.size ? `${p.size} sqft` : '';
  const bhkStr = [p.bhk, sizeStr].filter(Boolean).join(' · ');

  const scoreClass =
    score == null ? '' :
    score >= 75 ? 'match-high' :
    score >= 50 ? 'match-med' : 'match-low';

  return (
    <div className="card" onClick={onClick}>
      {score != null && (
        <div className={`card-score ${scoreClass}`}>
          {score}
          <span className="lbl">MATCH</span>
        </div>
      )}
      <div className="card-body">
        <div className="card-price">
          {fmtRentFull(p.rent)} <small>/mo</small>
        </div>
        <div className="card-bhk">{bhkStr}</div>
        <div className="card-loc">📍 {p.locality || p.society || 'Bangalore'}</div>

        {reasons && reasons.length > 0 && (
          <div className="card-reasons">
            {reasons.slice(0, 3).map((r, i) => (
              <span key={i} className={`chip ${r.kind}`}>{r.text}</span>
            ))}
          </div>
        )}

        {!compact && p.url && (
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            style={{
              display: 'inline-block', marginTop: 10, color: 'var(--primary)',
              fontSize: 12, fontWeight: 700,
            }}
          >
            View full listing →
          </a>
        )}
      </div>
    </div>
  );
}
