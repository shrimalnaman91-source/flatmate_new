import React, { useMemo, useState, useEffect } from 'react';
import listingsData from './data/listings.json';
import MapView from './components/MapView';
import FilterBar from './components/FilterBar';
import PropertyCard from './components/PropertyCard';

const DEFAULT_FILTERS = {
  budgetMin: null, budgetMax: null,
  bhks: [],
  lookingFor: null,
  gender: null,
  amenities: [], // 'FURNISHED' | 'BATHROOM'
  vegOnly: false, noAlcohol: false, noSmoking: false,
  includeNoPhotos: false,
};

// Breakpoint hook - drives the list/map toggle on mobile
function useIsMobile(breakpoint = 900) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < breakpoint : false
  );
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [breakpoint]);
  return isMobile;
}

export default function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState('list'); // 'list' | 'map' (only meaningful on mobile)
  const [flyTarget, setFlyTarget] = useState(null);
  const isMobile = useIsMobile();

  const filtered = useMemo(() => {
    return listingsData.filter((l) => {
      // Budget
      if (filters.budgetMin != null && l.rent < filters.budgetMin) return false;
      if (filters.budgetMax != null && l.rent > filters.budgetMax) return false;

      // BHK (multi-select; OR within BHK)
      if (filters.bhks.length > 0) {
        const matchesBhk = filters.bhks.some((b) => {
          if (b === '4BHK') return l.bhk === '4BHK' || l.bhk === '4+BHK';
          return l.bhk === b;
        });
        if (!matchesBhk) return false;
      }

      // Gender
      if (filters.gender) {
        const t = l.tenant;
        // If listing is gender-restricted and it's the opposite, exclude
        if (t && (t === 'MALE' || t === 'FEMALE') && t !== filters.gender) return false;
      }

      // Amenities
      if (filters.amenities.includes('FURNISHED')) {
        if (l.furnishing !== 'FF' && l.furnishing !== 'SF') return false;
      }
      if (filters.amenities.includes('BATHROOM')) {
        if (!l.bathroom || l.bathroom < 1) return false;
      }

      // Locality search - substring match on locality or society
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${l.locality || ''} ${l.society || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [filters, searchQuery]);

  // Stable key for map auto-fit: changes when the filter set changes meaningfully.
  // We don't want to refit on every tiny filter change (it's jarring), so key on search query and BHK set.
  const fitKey = useMemo(() => `${searchQuery}|${filters.bhks.join(',')}`, [searchQuery, filters.bhks]);

  const handleCardClick = (listing) => {
    if (isMobile) {
      setView('map');
    }
    setFlyTarget({ ...listing, _ts: Date.now() });
  };

  // Desktop: show both columns. Mobile: show one based on view.
  const appClass = isMobile ? `app view-${view}` : 'app';

  return (
    <div className={appClass}>
      <FilterBar
        filters={filters}
        setFilters={setFilters}
        view={view}
        onViewChange={setView}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <div className="main">
        <div className="results-col">
          <div className="results-header">
            <div className="count-label">
              Showing <b>{Math.min(filtered.length, 50)}</b> of <b>{filtered.length.toLocaleString()}</b> results
            </div>
          </div>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-3)' }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>🔍</div>
              <div style={{ fontWeight: 700, color: 'var(--text-2)', marginBottom: 4, fontSize: 15 }}>No matches found</div>
              <div style={{ fontSize: 13 }}>Try adjusting your filters or search</div>
            </div>
          ) : (
            <div className="cards-grid">
              {filtered.slice(0, 50).map((l) => (
                <PropertyCard key={l.id} listing={l} onClick={() => handleCardClick(l)} />
              ))}
            </div>
          )}
        </div>

        <div className="map-col">
          <MapView listings={filtered} flyTarget={flyTarget} fitKey={fitKey} />
        </div>
      </div>
    </div>
  );
}
