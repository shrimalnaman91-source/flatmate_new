import React, { useState } from 'react';
import { fmtRent, photoFor, FURNISHING_LABEL, TENANT_LABEL } from '../utils/format';

export default function PropertyCard({ listing, onClick }) {
  const p = listing;
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const title = p.locality
    ? `Flatmate in ${p.locality}`
    : (p.society || 'Flatmate in Bangalore');

  const tags = [];
  if (p.tenant) tags.push({ icon: '👤', text: TENANT_LABEL[p.tenant] || p.tenant });
  if (p.bhk) tags.push({ icon: '🛏️', text: p.bhk });
  if (p.furnishing) tags.push({ icon: '🛋️', text: FURNISHING_LABEL[p.furnishing] || p.furnishing });
  if (p.size) tags.push({ icon: '📐', text: `${p.size} sqft` });
  if (p.bathroom > 0) tags.push({ icon: '🚿', text: `${p.bathroom} Bath` });
  if (p.balcony > 0) tags.push({ icon: '🌿', text: `${p.balcony} Balcony` });
  const visible = tags.slice(0, 2);
  const more = tags.length - visible.length;

  // Gradient fallback shown while image loads or if it fails
  const fallbackGradient = (() => {
    const palettes = [
      ['#FDE5EA', '#FFA6B7'], ['#FFE4D1', '#FFB980'], ['#FEF3C7', '#FCD34D'],
      ['#DCFCE7', '#86EFAC'], ['#CFFAFE', '#67E8F9'], ['#DBEAFE', '#93C5FD'],
      ['#E0E7FF', '#A5B4FC'], ['#F3E8FF', '#C4B5FD'], ['#FCE7F3', '#F9A8D4'],
    ];
    let hash = 0;
    const s = String(p.id || '');
    for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
    const g = palettes[hash % palettes.length];
    return `linear-gradient(135deg, ${g[0]} 0%, ${g[1]} 100%)`;
  })();

  return (
    <div className="card" onClick={onClick}>
      <div className="card-photo" style={{ background: fallbackGradient }}>
        {!imgFailed && (
          <img
            src={photoFor(p.id, 400, 300)}
            alt=""
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgFailed(true)}
            style={{
              width: '100%', height: '100%', objectFit: 'cover',
              opacity: imgLoaded ? 1 : 0,
              transition: 'opacity 0.3s ease-out',
            }}
          />
        )}
        {p.bhk && <span className="badge">🏠 {p.bhk}</span>}
      </div>
      <div className="card-body">
        <div className="card-title">{title}</div>
        <div className="card-rent-row">
          <div className="card-rent-col">
            <div className="rc-label">Rent</div>
            <div className="rc-value">₹{p.rent.toLocaleString('en-IN')}</div>
          </div>
          {p.deposit && (
            <div className="card-rent-col" style={{ borderLeft: '1px solid var(--border)', paddingLeft: 14 }}>
              <div className="rc-label">Deposit</div>
              <div className="rc-value">₹{p.deposit.toLocaleString('en-IN')}</div>
            </div>
          )}
        </div>
        <div className="card-tags">
          {visible.map((t, i) => (
            <span key={i} className="card-tag"><span>{t.icon}</span>{t.text}</span>
          ))}
          {more > 0 && <span className="card-tag more">+{more}</span>}
        </div>
      </div>
    </div>
  );
}
