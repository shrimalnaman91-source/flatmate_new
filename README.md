# Flatmate Finder · Bangalore

A mobile-first flatmate search product. Tenant tells us about themselves (budget, flat type, gender, office location, commute tolerance) and every listing in the city gets scored against their preferences and ranked.

**No API keys. No signup. No billing.** Runs entirely in the browser.

## What it does

### Core map
- **~1,780 Bangalore listings** pre-processed into static JSON
- **Interactive map** (Leaflet + CARTO Voyager tiles) with marker clustering
- **Price pills** colour-coded by rent band (green · red · amber · purple)
- **Pill-shaped cluster markers** (no round blobs)

### Tenant matching (the hook)
Tap the search bar at the top → tell us:
- **Budget range** (min/max ₹)
- **Flat type** (1RK / 1BHK / 2BHK / 3BHK / 4+BHK)
- **Gender** (used for gender-restricted listings)
- **Office location** — autocomplete over 207 Bangalore localities + preset chips for popular tech hubs (Koramangala, Whitefield, Electronic City, etc.)
- **Max commute** km

We then:
- **Score every listing 0–100** — budget fit (40pts), BHK match (15), gender compatibility (15), commute distance (30)
- **Disqualify** listings that are way over budget, require the other gender, or exceed commute × 1.5
- **Rank** surviving listings by score in the bottom sheet
- **Highlight top 10 matches** on the map with filled red markers
- **Show match reasons as chips** on each result card ("Within budget", "3.2km from office", "Slightly over budget", etc.)
- **Draw a dashed red circle** on the map showing your commute radius around the office pin

### Mobile-first UI
- **Full-screen map** — nothing hides it
- **Floating search bar** at the top (shows current preferences as a summary once set)
- **BHK pill row** below the search bar — horizontal scroll
- **Bottom sheet** with three states (collapsed / half / full) for the ranked list
- **Tap a card** → map flies to that listing and opens its popup

### Design
- NoBroker-inspired palette — primary `#FD3752`, light surfaces, system fonts
- Safe-area aware (mobile notches / home bars)
- Works great on desktop too — sheet becomes a floating panel bottom-right

## Tech stack

- **React 18** + **Vite 6**
- **react-leaflet 4** + **react-leaflet-cluster 2** + **leaflet 1.9**
- **CARTO Voyager** tiles over **OpenStreetMap** — free, no key
- Hand-written CSS with CSS variables
- Static JSON data (`src/data/listings.json`, `src/data/localities.json`)
- No backend, no auth, no database

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173. No `.env` needed.

## Deploy

```bash
npx vercel --prod
```

That's it. See `DEPLOY.md` for Netlify / GitHub Pages alternatives.

## Project structure

```
src/
├── App.jsx                    # Root: state for prefs, BHK filter, fly-to target
├── main.jsx
├── styles.css                 # All styles; :root CSS vars set the theme
├── data/
│   ├── listings.json          # 1,786 listings (lat, lng, rent, bhk, …)
│   └── localities.json        # 207 Bangalore localities + centroids
├── components/
│   ├── TopBar.jsx             # Brand + search-summary pill + BHK pill row
│   ├── SearchPanel.jsx        # Full-screen prefs overlay (budget/BHK/office/commute)
│   ├── MapView.jsx            # Map, clusters, office marker, commute circle, fly-to
│   ├── BottomSheet.jsx        # Ranked results list with 3 snap states
│   └── ListingCard.jsx        # Score badge + price + reasons chips
└── utils/
    ├── matching.js            # scoreListing() + rankListings()
    └── format.js              # ₹ / band helpers
```

## Tweaking the match algorithm

Everything lives in `src/utils/matching.js`. Scoring weights are literal numbers at the top of `scoreListing()`:

| Signal | Weight | Disqualifies if… |
|--------|-------:|------------------|
| Budget | 40 | Rent > max × 1.25 |
| Commute | 30 | Distance > max × 1.5 |
| BHK match | 15 | — (partial credit for ±1 BHK) |
| Gender | 15 | Listing restricts to the other gender |

Reasons returned from `scoreListing()` get surfaced directly on the listing card, so if you change the algorithm, the UI copy updates automatically.

## Extending

- **Persist preferences** across sessions → `localStorage` in `App.jsx`
- **Heatmap of match density** → [leaflet.heat](https://github.com/Leaflet/Leaflet.heat) layer keyed on score
- **Favourites / shortlist** → add a `savedIds` state + bookmark button on `ListingCard`
- **Flatmate-specific fields** (existing occupants, room type, move-in date) → extend preprocessing script, add weights in `scoreListing`
- **Real geocoding** (any office address, not just localities) → plug in Nominatim (free) or Mapbox geocoder in `SearchPanel`
- **Commute time** instead of straight-line km → OpenRouteService API (free tier) for the office point ↔ listing legs

## Data preprocessing

The source CSV was cleaned by parsing coordinate strings (`"13.055° N"` → `13.055`), filtering to Bangalore's bounding box, dropping rows with missing or clearly invalid rent, and keeping only fields the UI uses. The locality index is a centroid-per-locality aggregation derived from the same CSV.

## Switching basemap

Change the `url` prop of `<TileLayer>` in `src/components/MapView.jsx`:

| Style | URL |
|-------|-----|
| CARTO Voyager (current, light) | `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png` |
| CARTO Positron (very light) | `https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png` |
| OSM Standard | `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png` |
| CARTO Dark | `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png` |

All free, keyless. If you switch to a dark basemap, also swap the theme in `src/styles.css` (the `:root` block is where all the colours live).
# flatmate_4
# flatmate_4
# flatmate_5
# flatmate_5
# flatmate_new
