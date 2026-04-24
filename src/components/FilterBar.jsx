import React, { useState } from 'react';
import FilterDropdown from './FilterDropdown';

const BUDGET_PRESETS = [
  { label: 'Under ₹10k', min: 0, max: 10000 },
  { label: '₹10k - 20k', min: 10000, max: 20000 },
  { label: '₹20k - 35k', min: 20000, max: 35000 },
  { label: '₹35k - 50k', min: 35000, max: 50000 },
  { label: 'Above ₹50k', min: 50000, max: null },
];

const BHK_OPTIONS = ['1RK', '1BHK', '2BHK', '3BHK', '4BHK'];

export default function FilterBar({
  filters, setFilters,
  view, onViewChange,
  searchQuery, onSearchChange,
}) {
  const [open, setOpen] = useState(null); // 'budget' | 'type' | 'more' | null

  const hasBudget = filters.budgetMin != null || filters.budgetMax != null;
  const hasType = filters.bhks.length > 0 || filters.lookingFor;
  const hasMore = filters.gender
    || filters.furnishing.length > 0
    || filters.minBathrooms != null
    || filters.minBalconies != null
    || filters.tenantTypes.length > 0;

  const budgetLabel = hasBudget
    ? `₹${formatK(filters.budgetMin ?? 0)} - ${filters.budgetMax ? '₹' + formatK(filters.budgetMax) : 'Any'}`
    : 'Budget';

  const typeLabel = filters.bhks.length > 0
    ? (filters.bhks.length <= 2 ? filters.bhks.join(', ') : `${filters.bhks.length} types`)
    : (filters.lookingFor || 'Flat Type');

  const hasAny = hasBudget || hasType || hasMore;

  return (
    <div className="filterbar">
      <div className="filterbar-top">
        <div className="search-input">
          <span className="pin-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
          </span>
          <input
            type="text"
            placeholder='Search "any locality"'
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <div className="sort-by">
          Sort By: <b>Relevance ▾</b>
        </div>
      </div>

      <div className="filterbar-bottom">
        <div className="filter-scroll">
          {/* Budget */}
          <div style={{ position: 'relative' }}>
            <button
              className={`filter-pill ${open === 'budget' ? 'active' : hasBudget ? 'has-value' : ''}`}
              onClick={() => setOpen(open === 'budget' ? null : 'budget')}
            >
              {budgetLabel} <span className="caret">▼</span>
            </button>
            {open === 'budget' && (
              <FilterDropdown onClose={() => setOpen(null)}>
                <BudgetPicker filters={filters} setFilters={setFilters} onDone={() => setOpen(null)} />
              </FilterDropdown>
            )}
          </div>

          {/* Flat Type */}
          <div style={{ position: 'relative' }}>
            <button
              className={`filter-pill ${open === 'type' ? 'active' : hasType ? 'has-value' : ''}`}
              onClick={() => setOpen(open === 'type' ? null : 'type')}
            >
              {typeLabel} <span className="caret">▼</span>
            </button>
            {open === 'type' && (
              <FilterDropdown onClose={() => setOpen(null)}>
                <TypePicker filters={filters} setFilters={setFilters} />
              </FilterDropdown>
            )}
          </div>

          {/* More Filters */}
          <div style={{ position: 'relative' }}>
            <button
              className={`filter-pill ${open === 'more' ? 'active' : hasMore ? 'has-value' : ''}`}
              onClick={() => setOpen(open === 'more' ? null : 'more')}
            >
              More Filters
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="4" y1="6" x2="20" y2="6"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="10" y1="18" x2="14" y2="18"/>
              </svg>
            </button>
            {open === 'more' && (
              <FilterDropdown onClose={() => setOpen(null)}>
                <MoreFilters filters={filters} setFilters={setFilters} />
              </FilterDropdown>
            )}
          </div>

          {hasAny && (
            <button
              className="clear-filters-btn"
              title="Clear all filters"
              onClick={() => setFilters((f) => ({
                ...f,
                budgetMin: null, budgetMax: null,
                bhks: [], lookingFor: null,
                gender: null,
                furnishing: [],
                minBathrooms: null, minBalconies: null,
                tenantTypes: [],
              }))}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          )}
        </div>

        {/* View toggle - fixed on the right */}
        <div className="view-toggle">
          <button className={view === 'list' ? 'active' : ''} onClick={() => onViewChange('list')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
              <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
            </svg>
            List
          </button>
          <button className={view === 'map' ? 'active' : ''} onClick={() => onViewChange('map')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>
            </svg>
            Map
          </button>
        </div>
      </div>
    </div>
  );
}

function formatK(n) {
  if (n == null) return '';
  if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `${Math.round(n / 1000)}k`;
  return n;
}

function BudgetPicker({ filters, setFilters, onDone }) {
  return (
    <div>
      <h4>Monthly rent budget</h4>
      <div className="budget-inputs">
        <input
          inputMode="numeric" placeholder="Min ₹"
          value={filters.budgetMin ?? ''}
          onChange={(e) => setFilters((f) => ({
            ...f, budgetMin: e.target.value ? Number(e.target.value.replace(/\D/g, '')) : null
          }))}
        />
        <span style={{ color: 'var(--text-3)' }}>—</span>
        <input
          inputMode="numeric" placeholder="Max ₹"
          value={filters.budgetMax ?? ''}
          onChange={(e) => setFilters((f) => ({
            ...f, budgetMax: e.target.value ? Number(e.target.value.replace(/\D/g, '')) : null
          }))}
        />
      </div>
      <div className="budget-presets">
        {BUDGET_PRESETS.map((p) => {
          const active = filters.budgetMin === p.min && filters.budgetMax === p.max;
          return (
            <button key={p.label}
              className={`budget-preset ${active ? 'active' : ''}`}
              onClick={() => setFilters((f) => ({ ...f, budgetMin: p.min, budgetMax: p.max }))}
            >{p.label}</button>
          );
        })}
      </div>
      <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
        <button className="btn btn-primary" style={{ padding: '9px 18px', fontSize: 13 }} onClick={onDone}>Apply</button>
      </div>
    </div>
  );
}

function TypePicker({ filters, setFilters }) {
  const toggleBhk = (b) => setFilters((f) => ({
    ...f, bhks: f.bhks.includes(b) ? f.bhks.filter((x) => x !== b) : [...f.bhks, b],
  }));
  return (
    <div className="filters-grid" style={{ maxWidth: 340 }}>
      <div className="label">Flat Size</div>
      <div className="value-row">
        {BHK_OPTIONS.map((b) => (
          <button key={b}
            className={`pill-check ${filters.bhks.includes(b) ? 'active' : ''}`}
            onClick={() => toggleBhk(b)}
          >
            <span className="check-icon">{filters.bhks.includes(b) ? '✓' : ''}</span>{b}
          </button>
        ))}
      </div>

      <div className="label">Looking for</div>
      <div className="value-row">
        {['1 room', '2 rooms', 'Entire flat'].map((opt) => (
          <button key={opt}
            className={`pill-check ${filters.lookingFor === opt ? 'active' : ''}`}
            onClick={() => setFilters((f) => ({ ...f, lookingFor: f.lookingFor === opt ? null : opt }))}
          >
            <span className="check-icon">{filters.lookingFor === opt ? '✓' : ''}</span>{opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function MoreFilters({ filters, setFilters }) {
  const toggleFurnishing = (val) => setFilters((f) => ({
    ...f,
    furnishing: f.furnishing.includes(val) ? f.furnishing.filter((x) => x !== val) : [...f.furnishing, val],
  }));

  const toggleTenant = (val) => setFilters((f) => ({
    ...f,
    tenantTypes: f.tenantTypes.includes(val) ? f.tenantTypes.filter((x) => x !== val) : [...f.tenantTypes, val],
  }));

  return (
    <div style={{ minWidth: 380 }}>
      <div className="filters-grid">
        <div className="label">Gender</div>
        <div className="value-row">
          {[
            { key: 'MALE', label: '🧑 Male' },
            { key: 'FEMALE', label: '👩 Female' },
            { key: null, label: 'Any' },
          ].map((g) => (
            <button key={String(g.key)}
              className={`pill-check ${filters.gender === g.key ? 'active' : ''}`}
              onClick={() => setFilters((f) => ({ ...f, gender: g.key }))}
            >{g.label}</button>
          ))}
        </div>

        <div className="label">Furnishing</div>
        <div className="value-row">
          {[
            { key: 'FF', label: '🛋️ Fully' },
            { key: 'SF', label: '🪑 Semi' },
            { key: 'UF', label: '📦 Unfurnished' },
          ].map((fu) => (
            <button key={fu.key}
              className={`pill-check ${filters.furnishing.includes(fu.key) ? 'active' : ''}`}
              onClick={() => toggleFurnishing(fu.key)}
            >
              <span className="check-icon">{filters.furnishing.includes(fu.key) ? '✓' : ''}</span>{fu.label}
            </button>
          ))}
        </div>

        <div className="label">Bathrooms</div>
        <div className="value-row">
          {[1, 2, 3].map((n) => (
            <button key={n}
              className={`pill-check ${filters.minBathrooms === n ? 'active' : ''}`}
              onClick={() => setFilters((f) => ({ ...f, minBathrooms: f.minBathrooms === n ? null : n }))}
            >
              <span className="check-icon">{filters.minBathrooms === n ? '✓' : ''}</span>{n}+
            </button>
          ))}
        </div>

        <div className="label">Balconies</div>
        <div className="value-row">
          {[1, 2, 3].map((n) => (
            <button key={n}
              className={`pill-check ${filters.minBalconies === n ? 'active' : ''}`}
              onClick={() => setFilters((f) => ({ ...f, minBalconies: f.minBalconies === n ? null : n }))}
            >
              <span className="check-icon">{filters.minBalconies === n ? '✓' : ''}</span>{n}+
            </button>
          ))}
        </div>

        <div className="label">Tenant type</div>
        <div className="value-row">
          {[
            { key: 'BACHELOR', label: 'Bachelors' },
            { key: 'FAMILY', label: 'Family' },
            { key: 'COMPANY', label: 'Company' },
          ].map((t) => (
            <button key={t.key}
              className={`pill-check ${filters.tenantTypes.includes(t.key) ? 'active' : ''}`}
              onClick={() => toggleTenant(t.key)}
            >
              <span className="check-icon">{filters.tenantTypes.includes(t.key) ? '✓' : ''}</span>{t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
