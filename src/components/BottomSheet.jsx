import React, { useState } from 'react';
import ListingCard from './ListingCard';

export default function BottomSheet({ ranked, hasPrefs, onCardClick }) {
  const [state, setState] = useState('collapsed'); // collapsed | half | full

  const cycle = () => {
    setState((s) => (s === 'collapsed' ? 'half' : s === 'half' ? 'full' : 'collapsed'));
  };

  const total = ranked.length;

  return (
    <div className={`sheet ${state}`}>
      <div className="sheet-handle" onClick={cycle} />
      <div className="sheet-header" onClick={cycle}>
        <div>
          <div className="sheet-title">
            {hasPrefs ? (
              <>Your <span className="count">{total}</span> matches</>
            ) : (
              <>{total.toLocaleString()} listings</>
            )}
          </div>
          <div className="sheet-sub">
            {hasPrefs ? 'Ranked by fit · tap to view on map' : 'Tell us about yourself for personalised matches'}
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); cycle(); }}
          style={{ fontSize: 14, fontWeight: 700, color: 'var(--primary)' }}
        >
          {state === 'full' ? 'Collapse' : 'See all'}
        </button>
      </div>

      <div className="sheet-list">
        {ranked.slice(0, 50).map(({ listing, score, reasons, commuteKm }) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            score={score}
            reasons={reasons}
            commuteKm={commuteKm}
            onClick={() => onCardClick(listing)}
            compact
          />
        ))}
        {ranked.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-3)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🔍</div>
            <div style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>No matches found</div>
            <div style={{ fontSize: 13 }}>Try widening your budget or commute radius</div>
          </div>
        )}
      </div>
    </div>
  );
}
