import React, { useMemo, useState } from 'react';
import listingsData from './data/listings.json';
import MapView from './components/MapView';
import TopBar from './components/TopBar';
import SearchPanel from './components/SearchPanel';
import BottomSheet from './components/BottomSheet';
import { rankListings } from './utils/matching';

const EMPTY_PREFS = {
  budgetMin: null, budgetMax: null, bhk: null,
  gender: null, office: null, maxCommuteKm: null,
};

export default function App() {
  const [bhkFilter, setBhkFilter] = useState('all');
  const [prefs, setPrefs] = useState(EMPTY_PREFS);
  const [panelOpen, setPanelOpen] = useState(false);
  const [flyTarget, setFlyTarget] = useState(null);

  // Apply BHK pill filter (applied BEFORE scoring so the match count is accurate)
  const listingsAfterPill = useMemo(() => {
    if (bhkFilter === 'all') return listingsData;
    if (bhkFilter === '4BHK') {
      return listingsData.filter((l) => l.bhk === '4BHK' || l.bhk === '4+BHK');
    }
    return listingsData.filter((l) => l.bhk === bhkFilter);
  }, [bhkFilter]);

  const hasPrefs = Boolean(
    prefs.budgetMin || prefs.budgetMax || prefs.bhk ||
    prefs.gender || prefs.office
  );

  const ranked = useMemo(
    () => rankListings(listingsAfterPill, prefs),
    [listingsAfterPill, prefs]
  );

  const handleApply = (newPrefs) => {
    setPrefs(newPrefs);
    setPanelOpen(false);
  };

  const handleCardClick = (listing) => {
    setFlyTarget({ ...listing, _ts: Date.now() }); // _ts forces re-trigger
  };

  return (
    <div className="app">
      <MapView ranked={ranked} prefs={hasPrefs ? prefs : null} flyTarget={flyTarget} />

      <TopBar
        prefs={hasPrefs ? prefs : null}
        activeMatchCount={hasPrefs ? ranked.length : null}
        onOpenSearch={() => setPanelOpen(true)}
        bhkFilter={bhkFilter}
        onBhkChange={setBhkFilter}
      />

      <BottomSheet
        ranked={ranked}
        hasPrefs={hasPrefs}
        onCardClick={handleCardClick}
      />

      {panelOpen && (
        <SearchPanel
          initial={prefs}
          onClose={() => setPanelOpen(false)}
          onApply={handleApply}
        />
      )}
    </div>
  );
}
