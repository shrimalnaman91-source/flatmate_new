import React, { useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { fmtRent } from '../utils/format';
import PropertyCard from './PropertyCard';

const BANGALORE_CENTER = [12.9716, 77.5946];
const markerRegistry = new Map();

const priceIconCache = new Map();
function priceIcon(rent) {
  const key = String(rent);
  let icon = priceIconCache.get(key);
  if (!icon) {
    icon = L.divIcon({
      className: '',
      html: `<div class="price-pill">${fmtRent(rent)}</div>`,
      iconSize: [52, 22],
      iconAnchor: [26, 11],
    });
    priceIconCache.set(key, icon);
  }
  return icon;
}

function clusterIcon(cluster) {
  const count = cluster.getChildCount();
  const label = count === 1 ? '1 flat' : `${count} flats`;
  return L.divIcon({
    html: `<div class="cluster-pill">${label}</div>`,
    className: '',
    iconSize: L.point(70, 28, true),
  });
}

function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), 15), { duration: 0.7 });
    const t = setTimeout(() => {
      const m = markerRegistry.get(target.id);
      if (m?.openPopup) m.openPopup();
    }, 750);
    return () => clearTimeout(t);
  }, [target, map]);
  return null;
}

// Auto-fit map to result bounds when the result set changes substantially (eg filters)
function FitBounds({ listings, triggerKey }) {
  const map = useMap();
  useEffect(() => {
    if (!listings.length) return;
    if (listings.length > 500) {
      // Too many - just stay at Bangalore overview
      map.setView(BANGALORE_CENTER, 11);
      return;
    }
    const bounds = L.latLngBounds(listings.map((l) => [l.lat, l.lng]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }, [triggerKey]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function MapView({ listings, flyTarget, fitKey }) {
  const clusterKey = useMemo(
    () => `c-${listings.length}-${listings[0]?.id || 'empty'}`,
    [listings]
  );

  return (
    <MapContainer
      center={BANGALORE_CENTER}
      zoom={11}
      minZoom={9}
      maxZoom={18}
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom
      zoomControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
      />

      <MarkerClusterGroup
        key={clusterKey}
        chunkedLoading
        maxClusterRadius={60}
        disableClusteringAtZoom={16}
        showCoverageOnHover={false}
        spiderfyOnMaxZoom
        iconCreateFunction={clusterIcon}
      >
        {listings.map((listing) => (
          <Marker
            key={listing.id}
            position={[listing.lat, listing.lng]}
            icon={priceIcon(listing.rent)}
            ref={(ref) => {
              if (ref) markerRegistry.set(listing.id, ref);
              else markerRegistry.delete(listing.id);
            }}
          >
            <Popup minWidth={240} maxWidth={260}>
              <PropertyCard listing={listing} onClick={() => {}} />
            </Popup>
          </Marker>
        ))}
      </MarkerClusterGroup>

      <FlyTo target={flyTarget} />
      <FitBounds listings={listings} triggerKey={fitKey} />
    </MapContainer>
  );
}
