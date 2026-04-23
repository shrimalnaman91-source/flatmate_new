import React, { useState, useRef, useMemo, useEffect } from 'react';
import localities from '../data/localities.json';

// Known tech-park / popular-office presets (pre-geocoded by locality match)
const OFFICE_PRESETS = [
  'Koramangala', 'HSR Layout', 'Indiranagar', 'Whitefield',
  'Electronic City', 'Bellandur', 'Marathahalli', 'MG Road',
];

export default function SearchPanel({ initial, onClose, onApply }) {
  const [budgetMin, setBudgetMin] = useState(initial?.budgetMin ?? '');
  const [budgetMax, setBudgetMax] = useState(initial?.budgetMax ?? '');
  const [bhk, setBhk] = useState(initial?.bhk ?? null);
  const [gender, setGender] = useState(initial?.gender ?? null);
  const [officeQuery, setOfficeQuery] = useState(initial?.office?.label ?? '');
  const [office, setOffice] = useState(initial?.office ?? null);
  const [maxCommuteKm, setMaxCommuteKm] = useState(initial?.maxCommuteKm ?? 8);
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef(null);

  const suggestions = useMemo(() => {
    const q = officeQuery.trim().toLowerCase();
    if (!q) return localities.slice(0, 8);
    return localities
      .filter((l) => l.name.toLowerCase().includes(q))
      .slice(0, 8);
  }, [officeQuery]);

  // Lock body scroll while panel open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  const handleOfficeSelect = (loc) => {
    setOffice({ lat: loc.lat, lng: loc.lng, label: loc.name });
    setOfficeQuery(loc.name);
    setShowDropdown(false);
    inputRef.current?.blur();
  };

  const handleApply = () => {
    const parsed = {
      budgetMin: budgetMin ? Number(budgetMin) : null,
      budgetMax: budgetMax ? Number(budgetMax) : null,
      bhk,
      gender,
      office,
      maxCommuteKm: office ? maxCommuteKm : null,
    };
    onApply(parsed);
  };

  const handleReset = () => {
    onApply({
      budgetMin: null, budgetMax: null, bhk: null, gender: null, office: null, maxCommuteKm: null,
    });
  };

  return (
    <div className="panel-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="panel" role="dialog" aria-label="Search preferences">
        <div className="panel-header">
          <h2>Find my flatmate match</h2>
          <button className="panel-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <div className="panel-body">
          {/* Budget */}
          <div className="field">
            <label className="field-label">Monthly rent budget</label>
            <div className="budget-row">
              <input
                className="budget-input" inputMode="numeric" placeholder="Min ₹"
                value={budgetMin}
                onChange={(e) => setBudgetMin(e.target.value.replace(/[^0-9]/g, ''))}
              />
              <span style={{ color: 'var(--text-3)' }}>—</span>
              <input
                className="budget-input" inputMode="numeric" placeholder="Max ₹"
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value.replace(/[^0-9]/g, ''))}
              />
            </div>
          </div>

          {/* BHK */}
          <div className="field">
            <label className="field-label">Flat type</label>
            <div className="choice-row">
              {['1RK', '1BHK', '2BHK', '3BHK', '4BHK'].map((b) => (
                <button key={b}
                  className={`choice ${bhk === b ? 'active' : ''}`}
                  onClick={() => setBhk(bhk === b ? null : b)}
                >{b}</button>
              ))}
            </div>
          </div>

          {/* Gender */}
          <div className="field">
            <label className="field-label">I am</label>
            <div className="choice-row">
              <button className={`choice ${gender === 'MALE' ? 'active' : ''}`} onClick={() => setGender(gender === 'MALE' ? null : 'MALE')}>Male</button>
              <button className={`choice ${gender === 'FEMALE' ? 'active' : ''}`} onClick={() => setGender(gender === 'FEMALE' ? null : 'FEMALE')}>Female</button>
              <button className={`choice ${gender === null ? 'active' : ''}`} onClick={() => setGender(null)}>Prefer not to say</button>
            </div>
          </div>

          {/* Office */}
          <div className="field">
            <label className="field-label">Office / work location</label>
            <div className="autocomplete">
              <input
                ref={inputRef}
                className="autocomplete-input"
                placeholder="e.g. Koramangala, Whitefield..."
                value={officeQuery}
                onChange={(e) => {
                  setOfficeQuery(e.target.value);
                  setShowDropdown(true);
                  if (!e.target.value) setOffice(null);
                }}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
              />
              {showDropdown && suggestions.length > 0 && (
                <div className="autocomplete-dropdown">
                  {suggestions.map((s) => (
                    <div key={s.name} className="autocomplete-item"
                      onMouseDown={() => handleOfficeSelect(s)}
                    >
                      <span>📍 {s.name}</span>
                      <span className="count">{s.count} listings</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="preset-chips">
              {OFFICE_PRESETS.map((name) => {
                const loc = localities.find((l) => l.name === name);
                if (!loc) return null;
                return (
                  <button key={name} className="preset-chip" onClick={() => handleOfficeSelect(loc)}>
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Commute */}
          {office && (
            <div className="field">
              <label className="field-label">
                Max commute from {office.label}
              </label>
              <div className="slider-row">
                <input type="range" min="2" max="20" step="1"
                  value={maxCommuteKm}
                  onChange={(e) => setMaxCommuteKm(Number(e.target.value))}
                />
                <span className="slider-value">{maxCommuteKm} km</span>
              </div>
            </div>
          )}
        </div>

        <div className="panel-footer">
          <button className="btn btn-ghost" onClick={handleReset}>Reset</button>
          <button className="btn btn-primary" onClick={handleApply}>Show matches</button>
        </div>
      </div>
    </div>
  );
}
