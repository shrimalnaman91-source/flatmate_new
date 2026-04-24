import React, { useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { fmtRent } from '../utils/format';
import PropertyCard from './PropertyCard';

const BANGALORE_CENTER = [12.9716, 77.5946];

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

// Auto-fit map bounds when the filter set changes meaningfully
function FitBounds({ listings, triggerKey }) {
  const map = useMap();
  useEffect(() => {
    if (!listings.length) return;
    if (listings.length > 500) {
      map.setView(BANGALORE_CENTER, 11);
      return;
    }
    const bounds = L.latLngBounds(listings.map((l) => [l.lat, l.lng]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }, [triggerKey]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/**
 * When the map container goes from display:none to visible (mobile view toggle),
 * Leaflet's internal size cache is stale. Forcing invalidateSize() redraws tiles.
 * We also re-invalidate on window resize and orientation change.
 */
function InvalidateOnVisible({ visibleKey }) {
  const map = useMap();
  useEffect(() => {
    // Delay slightly so the CSS transition / layout has settled
    const t = setTimeout(() => map.invalidateSize(), 50);
    return () => clearTimeout(t);
  }, [visibleKey, map]);

  useEffect(() => {
    const onResize = () => map.invalidateSize();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [map]);

  return null;
}

export default function MapView({ listings, fitKey, visibleKey }) {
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
          >
            <Popup minWidth={240} maxWidth={260}>
              <PropertyCard
                listing={listing}
                onClick={() => {
                  if (listing.url) window.open(listing.url, '_blank', 'noopener,noreferrer');
                }}
              />
            </Popup>
          </Marker>
        ))}
      </MarkerClusterGroup>

      <FitBounds listings={listings} triggerKey={fitKey} />
      <InvalidateOnVisible visibleKey={visibleKey} />
    </MapContainer>
  );
}
