import React, { useMemo, useRef, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { fmtRent, bhkBand } from '../utils/format';
import ListingCard from './ListingCard';

// Shared across the module so FlyTo can look up markers registered by <Marker> refs
const markerRegistry = new Map();

const BANGALORE_CENTER = [12.9716, 77.5946];

const iconCache = new Map();
function priceIcon(rent, isTopMatch = false) {
  const band = bhkBand(rent);
  const label = fmtRent(rent);
  const key = `${band}|${label}|${isTopMatch ? 'top' : 'base'}`;
  let icon = iconCache.get(key);
  if (!icon) {
    icon = L.divIcon({
      className: '',
      html: `<div class="price-marker ${band} ${isTopMatch ? 'top-match' : ''}">${label}</div>`,
      iconSize: [52, 22],
      iconAnchor: [26, 11],
    });
    iconCache.set(key, icon);
  }
  return icon;
}

function clusterIcon(cluster) {
  const count = cluster.getChildCount();
  const size = count < 10 ? 'small' : count < 50 ? 'medium' : 'large';
  return L.divIcon({
    html: `<div class="cluster-marker ${size}">${count}</div>`,
    className: '',
    iconSize: L.point(48, 32, true),
  });
}

const officeIcon = L.divIcon({
  className: '',
  html: `<div style="
    background: #1A1A1A; color: white;
    padding: 4px 10px; border-radius: 999px;
    font-size: 11px; font-weight: 700;
    white-space: nowrap;
    box-shadow: 0 3px 10px rgba(0,0,0,0.3);
    border: 2px solid white;
  ">💼 Office</div>`,
  iconSize: [80, 24],
  iconAnchor: [40, 12],
});

// Imperatively fly to a listing when requested from the list
function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), 15), {
      duration: 0.8,
    });
    const timeout = setTimeout(() => {
      const marker = markerRegistry.get(target.id);
      if (marker && marker.openPopup) marker.openPopup();
    }, 850);
    return () => clearTimeout(timeout);
  }, [target, map]);
  return null;
}

export default function MapView({ ranked, prefs, flyTarget }) {
  const clusterKey = useMemo(
    () => `c-${ranked.length}-${ranked[0]?.listing?.id || 'empty'}-${prefs?.office?.label || ''}`,
    [ranked, prefs]
  );

  // Flag top 10 matches when we're in "matched" mode
  const topIds = useMemo(() => {
    if (!prefs || ranked[0]?.score == null) return new Set();
    return new Set(ranked.slice(0, 10).map((r) => r.listing.id));
  }, [ranked, prefs]);

  return (
    <div className="map-wrapper">
      <MapContainer
        center={BANGALORE_CENTER}
        zoom={11}
        minZoom={9}
        maxZoom={18}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
        />

        {prefs?.office && (
          <>
            <Marker
              position={[prefs.office.lat, prefs.office.lng]}
              icon={officeIcon}
              zIndexOffset={10000}
            />
            {prefs.maxCommuteKm && (
              <Circle
                center={[prefs.office.lat, prefs.office.lng]}
                radius={prefs.maxCommuteKm * 1000}
                pathOptions={{
                  color: '#FD3752',
                  fillColor: '#FD3752',
                  fillOpacity: 0.06,
                  weight: 1.5,
                  dashArray: '6 4',
                }}
              />
            )}
          </>
        )}

        <MarkerClusterGroup
          key={clusterKey}
          chunkedLoading
          maxClusterRadius={50}
          disableClusteringAtZoom={16}
          showCoverageOnHover={false}
          spiderfyOnMaxZoom
          iconCreateFunction={clusterIcon}
        >
          {ranked.map(({ listing, score, reasons, commuteKm }) => (
            <Marker
              key={listing.id}
              position={[listing.lat, listing.lng]}
              icon={priceIcon(listing.rent, topIds.has(listing.id))}
              ref={(ref) => {
                if (ref) markerRegistry.set(listing.id, ref);
                else markerRegistry.delete(listing.id);
              }}
            >
              <Popup minWidth={240} maxWidth={280}>
                <div style={{ padding: 4 }}>
                  <ListingCard
                    listing={listing}
                    score={score}
                    reasons={reasons}
                    commuteKm={commuteKm}
                    onClick={() => {}}
                  />
                </div>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>

        <FlyTo target={flyTarget} />
      </MapContainer>
    </div>
  );
}
