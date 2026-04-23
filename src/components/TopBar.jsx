import React from 'react';

const BHK_OPTIONS = [
  { key: 'all', label: 'All' },
  { key: '1RK', label: '1RK' },
  { key: '1BHK', label: '1BHK' },
  { key: '2BHK', label: '2BHK' },
  { key: '3BHK', label: '3BHK' },
  { key: '4BHK', label: '4+BHK' },
];

export default function TopBar({ prefs, onOpenSearch, bhkFilter, onBhkChange, activeMatchCount }) {
  const summary = summarisePrefs(prefs);
  const hasPrefs = summary !== null;

  return (
    <div className="topbar">
      <div className="topbar-row">
        <div className="brand">
          <span className="brand-dot">F</span>
          <span>FlatMate</span>
        </div>
        <button className="search-btn" onClick={onOpenSearch} aria-label="Edit search preferences">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
          </svg>
          <span className="label">{hasPrefs ? summary : 'Tell us what you need'}</span>
          {hasPrefs && activeMatchCount != null && (
            <span className="pill-count">{activeMatchCount}</span>
          )}
        </button>
      </div>

      <div className="pill-row" role="tablist">
        {BHK_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            className={`pill ${bhkFilter === opt.key ? 'active' : ''}`}
            onClick={() => onBhkChange(opt.key)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function summarisePrefs(p) {
  if (!p) return null;
  const bits = [];
  if (p.budgetMax) bits.push(`≤ ₹${(p.budgetMax / 1000).toFixed(0)}k`);
  if (p.bhk) bits.push(p.bhk);
  if (p.office?.label) bits.push(`near ${p.office.label}`);
  return bits.length ? bits.join(' · ') : null;
}
